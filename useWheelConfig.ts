import { useState, useEffect, useCallback } from 'react';
import { WheelConfig, WheelItem } from '../types';
import { DEFAULT_CONFIG } from '../defaultConfig';

const STORAGE_KEY = 'spin_wheel_config';

export function useWheelConfig() {
  const [config, setConfig] = useState<WheelConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_CONFIG, ...parsed };
      } catch (e) {
        console.error('Failed to parse saved config', e);
      }
    }
    return DEFAULT_CONFIG;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const updateConfig = useCallback((newConfig: Partial<WheelConfig> | ((prev: WheelConfig) => WheelConfig)) => {
    setConfig(prev => {
      if (typeof newConfig === 'function') {
        return newConfig(prev);
      }
      return { ...prev, ...newConfig };
    });
  }, []);

  const resetToDefault = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
  }, []);

  const importConfig = useCallback((jsonString: string) => {
    try {
      const imported = JSON.parse(jsonString);
      if (imported && Array.isArray(imported.items)) {
        setConfig(imported);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const removeWinnerItem = useCallback((itemId: string) => {
    setConfig(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  }, []);

  return {
    config,
    updateConfig,
    resetToDefault,
    importConfig,
    removeWinnerItem
  };
}
