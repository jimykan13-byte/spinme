import React, { useState } from 'react';
import { Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Wheel } from './components/Wheel';
import { SettingsPanel } from './components/SettingsPanel';
import { WinnerModal } from './components/WinnerModal';
import { useWheelConfig } from './hooks/useWheelConfig';
import { WheelItem } from './types';

export default function App() {
  const { config, updateConfig, resetToDefault, importConfig, removeWinnerItem } = useWheelConfig();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [winner, setWinner] = useState<WheelItem | null>(null);

  const handleSpinComplete = (winningItem: WheelItem) => {
    setWinner(winningItem);
  };

  const handleCloseModal = () => {
    if (config.removeWinner && winner) {
      removeWinnerItem(winner.id);
    }
    setWinner(null);
  };

  const themeClasses = {
    light: 'bg-slate-50 text-slate-900',
    dark: 'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-950/30 via-slate-950 to-slate-950 text-slate-200',
    colorful: 'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/20 via-purple-900/40 to-slate-950 text-slate-200',
  };

  const isCustomBg = config.backgroundType === 'solid' || config.backgroundType === 'gradient' || config.backgroundType === 'image';
  
  const bgClass = isCustomBg 
    ? 'text-slate-200' 
    : themeClasses[config.backgroundTheme || 'dark'];

  const bgStyle = (isCustomBg && config.backgroundType !== 'image') ? {
    backgroundColor: config.backgroundType === 'solid' ? (config.backgroundColor1 || '#0f172a') : undefined,
    backgroundImage: config.backgroundType === 'gradient' ? `linear-gradient(135deg, ${config.backgroundColor1 || '#0f172a'}, ${config.backgroundColor2 || '#312e81'})` : undefined,
  } : undefined;

  return (
    <div 
      className={`h-[100dvh] flex flex-col relative overflow-hidden transition-colors duration-500 font-sans select-none ${bgClass}`}
      style={bgStyle}
    >
      {config.backgroundType === 'image' && (
        <div 
          className="absolute inset-0 z-0 pointer-events-none bg-slate-950" 
        >
          <div 
            className="absolute inset-0 w-full h-full"
            style={{
              backgroundImage: `url(${config.backgroundImageUrl || ''})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: config.backgroundImageOpacity ?? 0.5,
              transition: 'opacity 0.3s ease'
            }}
          />
        </div>
      )}

      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="absolute w-full top-0 left-0 right-0 p-6 flex justify-between items-center z-20 pointer-events-none"
      >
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
          <h1 
            className={`text-xl font-bold tracking-tight drop-shadow-sm ${config.appTitleColorType === 'solid' ? '' : 'bg-clip-text text-transparent'}`}
            style={
              config.appTitleColorType === 'solid' 
              ? { color: config.appTitleColor1 || '#818cf8' }
              : { backgroundImage: `linear-gradient(to right, ${config.appTitleColor1 || '#818cf8'}, white, ${config.appTitleColor2 || '#94a3b8'})` }
            }
          >
            {config.appTitle || 'SpinStudio'}
          </h1>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsSettingsOpen(true)}
          className={`p-2 rounded-lg transition-colors pointer-events-auto border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400 shadow-lg`}
          aria-label="Settings"
        >
          <Settings className="w-5 h-5 text-slate-400" />
        </motion.button>
      </motion.header>

      {/* Main Content */}
      <motion.main 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        className="flex-1 relative flex flex-col items-center justify-center p-4 sm:p-8 z-10 w-full h-full"
      >
        <Wheel 
          config={config} 
          onSpinComplete={handleSpinComplete} 
        />
        
        {config.items.length === 0 && (
          <div className="absolute bottom-10 bg-indigo-500/10 text-indigo-400 px-6 py-3 rounded-full backdrop-blur-md shadow-[0_0_20px_rgba(79,70,229,0.2)] text-[11px] uppercase tracking-widest font-bold animate-bounce border border-indigo-500/20">
            Open settings to add items
          </div>
        )}
      </motion.main>

      {/* Settings Overlay Drop Shadow */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
            onClick={() => setIsSettingsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Settings Panel */}
      <SettingsPanel
        config={config}
        updateConfig={updateConfig}
        resetToDefault={resetToDefault}
        importConfig={importConfig}
        isOpen={isSettingsOpen}
        setIsOpen={setIsSettingsOpen}
      />

      {/* Winner Modal */}
      <WinnerModal
        winner={winner}
        onClose={handleCloseModal}
        confettiEnabled={config.confettiEnabled}
        soundEnabled={config.soundEnabled}
        victorySound={config.victorySound}
        winnerMessage={config.winnerMessage || 'We Have A Winner!'}
      />
    </div>
  );
}
