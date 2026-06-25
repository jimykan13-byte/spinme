import React, { useState } from 'react';
import { WheelConfig, WheelItem } from '../types';
import { generateId } from '../defaultConfig';
import { Settings, X, Plus, Trash2, Download, Upload, RefreshCcw, ChevronUp, ChevronDown, Copy } from 'lucide-react';

interface SettingsPanelProps {
  config: WheelConfig;
  updateConfig: (updater: (prev: WheelConfig) => WheelConfig) => void;
  resetToDefault: () => void;
  importConfig: (jsonString: string) => boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function SettingsPanel({ config, updateConfig, resetToDefault, importConfig, isOpen, setIsOpen }: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<'items' | 'appearance' | 'settings' | 'data'>('items');
  const [importString, setImportString] = useState('');

  const handleAddItem = () => {
    updateConfig(prev => ({
      ...prev,
      items: [...prev.items, {
        id: generateId(),
        name: `Item ${prev.items.length + 1}`,
        color: `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`,
        weight: 1
      }]
    }));
  };

  const handleUpdateItem = (id: string, field: keyof WheelItem, value: any) => {
    updateConfig(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const handleDuplicateItem = (item: WheelItem) => {
    updateConfig(prev => {
      const newItems = [...prev.items];
      const index = newItems.findIndex(i => i.id === item.id);
      const duplicatedItem = {
        ...item,
        id: generateId(),
        name: item.name
      };
      if (index !== -1) {
        newItems.splice(index + 1, 0, duplicatedItem);
      } else {
        newItems.push(duplicatedItem);
      }
      return { ...prev, items: newItems };
    });
  };

  const handleRemoveItem = (id: string) => {
    updateConfig(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const handleMoveItem = (index: number, direction: number) => {
    updateConfig(prev => {
      const newItems = [...prev.items];
      if (index + direction >= 0 && index + direction < newItems.length) {
        const temp = newItems[index];
        newItems[index] = newItems[index + direction];
        newItems[index + direction] = temp;
      }
      return { ...prev, items: newItems };
    });
  };

  const handleConfigChange = (field: keyof WheelConfig, value: any) => {
    updateConfig(prev => ({ ...prev, [field]: value }));
  };

  const exportConfig = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "wheel_config.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-80 bg-slate-900 border-l border-slate-800 shadow-2xl z-40 flex flex-col transform transition-transform animate-in slide-in-from-right font-sans select-none text-slate-200">
      <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg overflow-hidden"
            style={{ backgroundColor: config.appLogoColor || '#4f46e5' }}
          >
            {config.appLogoImage ? (
              <img src={config.appLogoImage} alt="Logo" className="w-full h-full object-cover" />
            ) : config.appLogoIcon ? (
              <span className="text-white text-sm">{config.appLogoIcon}</span>
            ) : (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
            )}
          </div>
          <h2 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Settings</h2>
        </div>
        <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex px-2 pt-2 gap-1 border-b border-slate-800 overflow-x-auto shrink-0 bg-slate-900">
        {(['items', 'appearance', 'settings', 'data'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-[11px] font-semibold tracking-wider rounded-t-lg uppercase transition-colors ${activeTab === tab ? 'bg-slate-800 border-t border-l border-r border-slate-700 text-indigo-400' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 border-transparent'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-slate-900 custom-scrollbar">
        {activeTab === 'items' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">Segments ({config.items.length})</h3>
              <button onClick={handleAddItem} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-indigo-400 px-2 py-1 rounded border border-indigo-900/50 transition-colors flex items-center gap-1 font-semibold">
                <Plus className="w-3 h-3" /> Add Segment
              </button>
            </div>
            {config.items.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-8">No items added. Add some items to spin!</p>
            )}
            <div className="space-y-2">
              {config.items.map((item, index) => (
                <div key={item.id} className="flex flex-col gap-2 p-3 bg-slate-800/50 border border-slate-700/50 rounded-md group relative">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5 text-slate-500">
                      <button onClick={() => handleMoveItem(index, -1)} disabled={index === 0} className="hover:text-slate-300 disabled:opacity-30 p-0.5"><ChevronUp className="w-3 h-3" /></button>
                      <button onClick={() => handleMoveItem(index, 1)} disabled={index === config.items.length - 1} className="hover:text-slate-300 disabled:opacity-30 p-0.5"><ChevronDown className="w-3 h-3" /></button>
                    </div>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                      className="flex-1 min-w-0 px-3 py-1.5 text-sm border border-slate-700 bg-slate-900 rounded-md focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-200 placeholder-slate-600"
                      placeholder="Item Name"
                    />
                    <div className="w-8 h-8 rounded shrink-0 overflow-hidden border border-slate-700 cursor-pointer relative">
                        <input
                          type="color"
                          value={item.color}
                          onChange={(e) => handleUpdateItem(item.id, 'color', e.target.value)}
                          className="absolute inset-[-10px] w-12 h-12 cursor-pointer"
                        />
                    </div>
                    <button
                      onClick={() => handleDuplicateItem(item)}
                      className="p-1.5 shrink-0 text-indigo-400 hover:bg-indigo-500/10 hover:text-indigo-300 rounded transition-colors"
                      title="Duplicate Item"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 shrink-0 text-rose-400 hover:bg-rose-500/10 hover:text-rose-500 rounded transition-colors"
                      title="Remove Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 pl-6">
                    <span className="text-[10px] text-slate-500 font-medium">Weight:</span>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={item.weight}
                      onChange={(e) => handleUpdateItem(item.id, 'weight', parseInt(e.target.value))}
                      className="flex-1 accent-indigo-500"
                    />
                    <span className="text-[10px] font-mono bg-slate-800 px-2 py-1 rounded border border-slate-700 text-indigo-400">{item.weight}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">Visual Styling</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">App Title</label>
                <input 
                  type="text" 
                  value={config.appTitle || 'SpinStudio'}
                  onChange={(e) => handleConfigChange('appTitle', e.target.value)}
                  className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. SpinStudio"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[11px] font-medium text-slate-400 block mb-1">Logo Icon / Emoji</label>
                    <input 
                      type="text" 
                      value={config.appLogoIcon || ''}
                      onChange={(e) => handleConfigChange('appLogoIcon', e.target.value)}
                      className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                      placeholder="e.g. 🎡 (Empty = Default)"
                    />
                </div>
                <div>
                   <label className="text-[11px] font-medium text-slate-400 block mb-1">Logo Background</label>
                   <div className="w-full h-[38px] rounded overflow-hidden border border-slate-700 cursor-pointer relative">
                      <input
                        type="color"
                        value={config.appLogoColor || '#4f46e5'}
                        onChange={(e) => handleConfigChange('appLogoColor', e.target.value)}
                        className="absolute inset-[-10px] w-24 h-24 cursor-pointer"
                      />
                   </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Logo Image Upload / URL (Overrides Icon)</label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={config.appLogoImage || ''}
                    onChange={(e) => handleConfigChange('appLogoImage', e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleConfigChange('appLogoImage', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="text-[11px] font-medium text-slate-400 block mb-1">Title Color Type</label>
                   <select 
                     value={config.appTitleColorType || 'gradient'}
                     onChange={(e) => handleConfigChange('appTitleColorType', e.target.value)}
                     className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none h-[40px]"
                   >
                     <option value="solid">Solid Color</option>
                     <option value="gradient">Gradient</option>
                   </select>
                </div>
                <div>
                   <label className="text-[11px] font-medium text-slate-400 block mb-1">{config.appTitleColorType === 'solid' ? 'Title Color' : 'Title Color 1'}</label>
                   <div className="w-full h-[38px] rounded overflow-hidden border border-slate-700 cursor-pointer relative">
                      <input
                        type="color"
                        value={config.appTitleColor1 || '#818cf8'}
                        onChange={(e) => handleConfigChange('appTitleColor1', e.target.value)}
                        className="absolute inset-[-10px] w-24 h-24 cursor-pointer"
                      />
                   </div>
                </div>
              </div>

              {config.appTitleColorType !== 'solid' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="text-[11px] font-medium text-slate-400 block mb-1">Title Color 2</label>
                     <div className="w-full h-[38px] rounded overflow-hidden border border-slate-700 cursor-pointer relative">
                        <input
                          type="color"
                          value={config.appTitleColor2 || '#94a3b8'}
                          onChange={(e) => handleConfigChange('appTitleColor2', e.target.value)}
                          className="absolute inset-[-10px] w-24 h-24 cursor-pointer"
                        />
                     </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="text-[11px] font-medium text-slate-400 block mb-1">Background Type</label>
                   <select 
                     value={config.backgroundType || 'preset'}
                     onChange={(e) => handleConfigChange('backgroundType', e.target.value)}
                     className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none h-[40px]"
                   >
                     <option value="preset">Preset Theme</option>
                     <option value="solid">Solid Color</option>
                     <option value="gradient">Gradient</option>
                     <option value="image">Image Background</option>
                   </select>
                </div>
                {(!config.backgroundType || config.backgroundType === 'preset') && (
                  <div>
                    <label className="text-[11px] font-medium text-slate-400 block mb-1">Background Theme</label>
                    <select 
                      value={config.backgroundTheme}
                      onChange={(e) => handleConfigChange('backgroundTheme', e.target.value)}
                      className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none h-[40px]"
                    >
                      <option value="light">Minimal Light</option>
                      <option value="dark">Cosmic Dark</option>
                      <option value="colorful">Playful Colorful</option>
                    </select>
                  </div>
                )}
                {config.backgroundType === 'solid' && (
                  <div>
                     <label className="text-[11px] font-medium text-slate-400 block mb-1">Background Color</label>
                     <div className="w-full h-[38px] rounded overflow-hidden border border-slate-700 cursor-pointer relative">
                        <input
                          type="color"
                          value={config.backgroundColor1 || '#0f172a'}
                          onChange={(e) => handleConfigChange('backgroundColor1', e.target.value)}
                          className="absolute inset-[-10px] w-24 h-24 cursor-pointer"
                        />
                     </div>
                  </div>
                )}
                {config.backgroundType === 'gradient' && (
                  <div>
                     <label className="text-[11px] font-medium text-slate-400 block mb-1">Color 1</label>
                     <div className="w-full h-[38px] rounded overflow-hidden border border-slate-700 cursor-pointer relative">
                        <input
                          type="color"
                          value={config.backgroundColor1 || '#0f172a'}
                          onChange={(e) => handleConfigChange('backgroundColor1', e.target.value)}
                          className="absolute inset-[-10px] w-24 h-24 cursor-pointer"
                        />
                     </div>
                  </div>
                )}
              </div>

              {config.backgroundType === 'gradient' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="text-[11px] font-medium text-slate-400 block mb-1">Color 2</label>
                     <div className="w-full h-[38px] rounded overflow-hidden border border-slate-700 cursor-pointer relative">
                        <input
                          type="color"
                          value={config.backgroundColor2 || '#312e81'}
                          onChange={(e) => handleConfigChange('backgroundColor2', e.target.value)}
                          className="absolute inset-[-10px] w-24 h-24 cursor-pointer"
                        />
                     </div>
                  </div>
                </div>
              )}

              {config.backgroundType === 'image' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-medium text-slate-400 block mb-1">Image URL or Upload</label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={config.backgroundImageUrl || ''}
                        onChange={(e) => handleConfigChange('backgroundImageUrl', e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              handleConfigChange('backgroundImageUrl', reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-medium text-slate-400">Image Opacity</label>
                      <span className="text-[11px] text-slate-500">{Math.round((config.backgroundImageOpacity ?? 0.5) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={config.backgroundImageOpacity ?? 0.5}
                      onChange={(e) => handleConfigChange('backgroundImageOpacity', parseFloat(e.target.value))}
                      className="w-full accent-indigo-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Center Button Style</label>
                <select 
                  value={config.centerButtonStyle}
                  onChange={(e) => handleConfigChange('centerButtonStyle', e.target.value)}
                  className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none mb-2"
                >
                  <option value="modern">Modern Minimal</option>
                  <option value="classic">Classic Gradient</option>
                  <option value="solid">Solid Black</option>
                </select>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-8 h-8 rounded shrink-0 overflow-hidden border border-slate-700 cursor-pointer relative">
                      <input
                        type="color"
                        value={config.centerButtonColor}
                        onChange={(e) => handleConfigChange('centerButtonColor', e.target.value)}
                        className="absolute inset-[-10px] w-12 h-12 cursor-pointer"
                      />
                  </div>
                  <span className="text-[11px] text-slate-400">Hub Color</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Border Style</label>
                <select 
                  value={config.borderStyle}
                  onChange={(e) => handleConfigChange('borderStyle', e.target.value)}
                  className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="none">No Border</option>
                  <option value="solid">Solid White</option>
                  <option value="dashed">Dashed White</option>
                </select>
              </div>

              <div>
                <label className="flex text-[11px] font-medium text-slate-400 mb-1 justify-between">
                  <span>Wheel Size</span>
                  <span className="text-indigo-400 font-mono">{config.wheelSize}%</span>
                </label>
                <input 
                  type="range" min="40" max="100" 
                  value={config.wheelSize}
                  onChange={(e) => handleConfigChange('wheelSize', parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="flex text-[11px] font-medium text-slate-400 mb-1 justify-between">
                  <span>Center Hub Size</span>
                  <span className="text-indigo-400 font-mono">{config.centerButtonSize}%</span>
                </label>
                <input 
                  type="range" min="10" max="60" 
                  value={config.centerButtonSize}
                  onChange={(e) => handleConfigChange('centerButtonSize', parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="flex text-[11px] font-medium text-slate-400 mb-1 justify-between">
                  <span>Text Size</span>
                  <span className="text-indigo-400 font-mono">{config.textSize}px</span>
                </label>
                <input 
                  type="range" min="10" max="40" 
                  value={config.textSize}
                  onChange={(e) => handleConfigChange('textSize', parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Pointer Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.pointerColor}
                    onChange={(e) => handleConfigChange('pointerColor', e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={config.pointerColor}
                    onChange={(e) => handleConfigChange('pointerColor', e.target.value)}
                    className="flex-1 w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-1.5 text-sm font-mono focus:border-indigo-500 focus:outline-none uppercase"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">Behavior & Logic</h3>
            
            <div className="space-y-5">
              <div>
                <label className="flex text-[11px] font-medium text-slate-400 mb-1 justify-between">
                  <span>Spin Duration</span>
                  <span className="text-indigo-400 font-mono">{config.spinDuration / 1000}s</span>
                </label>
                <input 
                  type="range" min="1000" max="15000" step="500"
                  value={config.spinDuration}
                  onChange={(e) => handleConfigChange('spinDuration', parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="flex text-[11px] font-medium text-slate-400 mb-1 justify-between">
                  <span>Delay Before Modal</span>
                  <span className="text-indigo-400 font-mono">{config.delayBeforeResult / 1000}s</span>
                </label>
                <input 
                  type="range" min="0" max="3000" step="100"
                  value={config.delayBeforeResult}
                  onChange={(e) => handleConfigChange('delayBeforeResult', parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Spin Button Text</label>
                <input 
                  type="text" 
                  value={config.spinButtonText}
                  onChange={(e) => handleConfigChange('spinButtonText', e.target.value)}
                  className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. SPIN"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Spin Button Image URL or Upload</label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={config.spinButtonImage || ''}
                    onChange={(e) => handleConfigChange('spinButtonImage', e.target.value)}
                    placeholder="https://example.com/button.png"
                    className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleConfigChange('spinButtonImage', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Winner Message</label>
                <input 
                  type="text" 
                  value={config.winnerMessage}
                  onChange={(e) => handleConfigChange('winnerMessage', e.target.value)}
                  className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. We Have A Winner!"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-4">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-[11px] font-medium text-slate-300">Enable Sound Effects</span>
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${config.soundEnabled ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${config.soundEnabled ? 'left-[18px]' : 'left-0.5'}`}></div>
                  </div>
                  <input type="checkbox" checked={config.soundEnabled} onChange={(e) => handleConfigChange('soundEnabled', e.target.checked)} className="sr-only" />
                </label>

                {config.soundEnabled && (
                  <div className="space-y-3 pl-2 border-l-2 border-slate-800">
                    <div>
                      <label className="text-[10px] font-medium text-slate-400 block mb-1">Click Sound</label>
                      <select 
                        value={config.clickSound || 'tick1'} 
                        onChange={(e) => {
                          handleConfigChange('clickSound', e.target.value);
                          import('../utils/audio').then(m => m.playTickSound(e.target.value));
                        }}
                        className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="tick1">Classic Tick</option>
                        <option value="tick2">Digital Blip</option>
                        <option value="tick3">Soft Beep</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-slate-400 block mb-1">Victory Sound</label>
                      <select 
                        value={config.victorySound || 'win1'} 
                        onChange={(e) => {
                          handleConfigChange('victorySound', e.target.value);
                          import('../utils/audio').then(m => m.playWinSound(e.target.value));
                        }}
                        className="w-full border border-slate-700 bg-slate-900 text-slate-200 rounded-md p-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="win1">Classic Fanfare</option>
                        <option value="win2">Crystal Chime</option>
                        <option value="win3">Retro Horn</option>
                      </select>
                    </div>
                  </div>
                )}

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-[11px] font-medium text-slate-300">Winner Confetti Effect</span>
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${config.confettiEnabled ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${config.confettiEnabled ? 'left-[18px]' : 'left-0.5'}`}></div>
                  </div>
                  <input type="checkbox" checked={config.confettiEnabled} onChange={(e) => handleConfigChange('confettiEnabled', e.target.checked)} className="sr-only" />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-medium text-slate-300">Anti-Repeat Logic</span>
                    <span className="text-[9px] text-slate-500">Remove winner after spin</span>
                  </div>
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${config.removeWinner ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${config.removeWinner ? 'left-[18px]' : 'left-0.5'}`}></div>
                  </div>
                  <input type="checkbox" checked={config.removeWinner} onChange={(e) => handleConfigChange('removeWinner', e.target.checked)} className="sr-only" />
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="space-y-6">
            <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">Data Management</h3>
            
            <div className="space-y-4">
              <button 
                onClick={exportConfig}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Download className="w-4 h-4" /> Export Config (JSON)
              </button>

              <div className="pt-4 border-t border-slate-800">
                <label className="text-[11px] font-medium text-slate-400 block mb-2">Import JSON Configuration</label>
                <textarea 
                  value={importString}
                  onChange={(e) => setImportString(e.target.value)}
                  className="w-full h-32 p-3 font-mono text-[10px] border border-slate-700 bg-slate-800/50 text-slate-300 rounded-lg focus:border-indigo-500 focus:outline-none mb-2 placeholder-slate-600"
                  placeholder="Paste JSON here..."
                />
                <button 
                  onClick={() => {
                    if (importConfig(importString)) {
                      setImportString('');
                      alert('Configuration imported successfully!');
                    } else {
                      alert('Invalid configuration format.');
                    }
                  }}
                  disabled={!importString.trim()}
                  className="w-full flex justify-center items-center gap-2 bg-slate-800 disabled:bg-slate-800/50 hover:bg-slate-700 text-slate-200 py-3 rounded-xl transition-colors text-sm font-semibold border border-slate-700"
                >
                  <Upload className="w-4 h-4" /> Import Data
                </button>
              </div>

              <div className="pt-8 border-t border-slate-800">
                <button 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to reset all settings to default? You will lose any unsaved changes.')) {
                      resetToDefault();
                    }
                  }}
                  className="w-full flex justify-center items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 py-3 rounded-xl font-bold transition-colors text-sm"
                >
                  <RefreshCcw className="w-4 h-4" /> Factory Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
