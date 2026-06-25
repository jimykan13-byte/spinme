import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { WheelConfig, WheelItem } from '../types';
import { playTickSound } from '../utils/audio';

interface WheelProps {
  config: WheelConfig;
  onSpinComplete: (winner: WheelItem) => void;
}

export function Wheel({ config, onSpinComplete }: WheelProps) {
  const { items, spinDuration, soundEnabled, wheelSize, borderStyle, centerButtonStyle, textSize } = config;
  
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentRotation, setCurrentRotation] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  // Total weight for probability logic
  const totalWeight = useMemo(() => items.reduce((sum, item) => sum + item.weight, 0), [items]);

  // Calculate visual slice angles (all equal size visually)
  const slices = useMemo(() => {
    let startAngle = 0;
    const angle = items.length > 0 ? 360 / items.length : 360;
    return items.map(item => {
      const slice = { ...item, startAngle, endAngle: startAngle + angle, angle };
      startAngle += angle;
      return slice;
    });
  }, [items]);

  const spin = () => {
    if (isSpinning || items.length === 0 || totalWeight <= 0) return;
    
    setIsSpinning(true);
    
    // Choose winner based on weight
    const random = Math.random() * totalWeight;
    let weightSum = 0;
    let winningIndex = -1;
    for (let i = 0; i < items.length; i++) {
        weightSum += items[i].weight;
        if (random <= weightSum && items[i].weight > 0) {
            winningIndex = i;
            break;
        }
    }
    
    if (winningIndex === -1) {
        winningIndex = items.findIndex(i => i.weight > 0);
    }
    
    if (winningIndex === -1) {
        setIsSpinning(false);
        return;
    }

    const winner = slices[winningIndex];
    
    // The pointer is at the top (0 degrees because of polar curve offset -90).
    const winnerCenterAngle = winner.startAngle + winner.angle / 2;
    
    // We want winnerCenterAngle + finalRotation to be a multiple of 360.
    // So rotation remainder = 360 - winnerCenterAngle.
    const targetAngleMod = (360 - winnerCenterAngle) % 360;
    
    // Add multiple full rotations for the spin effect (e.g. 5 to 10 rotations)
    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const finalRotation = currentRotation + (360 - (currentRotation % 360)) + targetAngleMod + (extraSpins * 360);

    
    setCurrentRotation(finalRotation);

    // Audio ticking logic using requestAnimationFrame
    let start = performance.now();
    let lastTickAngle = currentRotation;

    const checkTick = () => {
      const now = performance.now();
      const elapsed = now - start;
      if (elapsed >= spinDuration) {
        setIsSpinning(false);
        setTimeout(() => {
            onSpinComplete(winner);
        }, config.delayBeforeResult || 500);
        return;
      }
      
      if (wheelRef.current && soundEnabled) {
        const computedStyle = window.getComputedStyle(wheelRef.current);
        const matrix = new DOMMatrix(computedStyle.transform);
        const currentDeg = Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);
        const normalizedDeg = (currentDeg + 360) % 360;
        
        // Find which segment the pointer (top = 270deg relative to wheel) is in
        // A simple approximation is just checking if we crossed a segment boundary.
        // It's easier since we know rotation increases:
        // Let's keep track of rotation progress
      }
      
      requestAnimationFrame(checkTick);
    };
    
    requestAnimationFrame(checkTick);
    
    // Simple tick fallback roughly based on time intervals 
    // real calculation requires tracking matrix which is complex for React renders
    if (soundEnabled) {
        let ticks = Math.floor(extraSpins * items.length);
        let intervalTime = spinDuration / ticks;
        // slowing down effect
        let tickInterval = setInterval(() => {
            playTickSound(config.clickSound || 'tick1');
        }, Math.max(50, intervalTime * 1.5));
        setTimeout(() => clearInterval(tickInterval), spinDuration);
    }
  };

  // SVG Path generation for slices
  const createPath = (startAngle: number, endAngle: number, radius: number) => {
    const start = polarToCartesian(radius, radius, radius, endAngle);
    const end = polarToCartesian(radius, radius, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
      "M", radius, radius,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  // 0 deg is top because of -90 in polarToCartesian, so startAngle=0 starts from top!
  // This means the winning calculation target angle mod needs adjustment.
  // If startAngle=0 is top, target angle mod should just bring winner center to 0.
  // Wait, I adjusted polarToCartesian with -90. So 0deg is visually TOP. 
  // Okay, winnerCenterAngle is currently relative to top. 
  // We want winnerCenterAngle + rotation = 0 (mod 360)
  // Let's fix the spin calculation.
  
  // Actually it's easier to compute it here because SVG coordinates are simpler.
  // If we rotate the SVG container, we just need to rotate it by -winnerCenterAngle.

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative flex items-center justify-center p-2 lg:p-20 w-full max-w-2xl mx-auto my-8"
    >
      {/* Outer Glow */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
        className="absolute w-[110%] h-[110%] rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none hidden md:block"
      ></motion.div>

      {/* Pointer */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", delay: 0.4 }}
        className="absolute top-0 lg:top-16 left-1/2 -translate-x-1/2 z-20"
      >
        <div 
          className="w-0 h-0 border-l-[16px] md:border-l-[20px] border-l-transparent border-r-[16px] md:border-r-[20px] border-r-transparent border-t-[24px] md:border-t-[30px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] z-20 relative"
          style={{ borderTopColor: config.pointerColor || '#ffffff' }}
        ></div>
        <div 
          className="w-3 h-3 md:w-4 md:h-4 absolute -top-1 left-1/2 -translate-x-1/2 rounded-full ring-4 ring-slate-950 z-30"
          style={{ backgroundColor: config.centerButtonColor || '#6366f1' }}
        ></div>
      </motion.div>

      {/* Wheel Container */}
      <motion.div 
        layout
        className="relative overflow-hidden rounded-full shadow-[0_0_80px_rgba(79,70,229,0.2)] flex items-center justify-center ring-4 ring-slate-800"
        style={{
          width: `${wheelSize}%`, // Use percentage of parent container
          aspectRatio: '1 / 1',
          maxWidth: '500px', // Fallback max
          border: config.borderStyle === 'solid' ? '8px solid #0f172a' : config.borderStyle === 'dashed' ? '8px dashed #0f172a' : '8px solid #0f172a',
        }}
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
      >
        <div 
          ref={wheelRef}
          className="w-full h-full rounded-full relative z-0"
          style={{
            transform: `rotate(${currentRotation}deg)`,
            transition: `transform ${spinDuration}ms cubic-bezier(0.2, 0.8, 0.1, 1)`,
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full rounded-full">
            {slices.map((slice, i) => {
              const centerAngle = slice.startAngle + slice.angle / 2;

              return (
                <motion.g 
                  key={slice.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.path
                    d={createPath(slice.startAngle, slice.endAngle, 50)}
                    fill={slice.color}
                    stroke="rgba(0,0,0,0.2)"
                    strokeWidth="0.5"
                    animate={{ d: createPath(slice.startAngle, slice.endAngle, 50) }}
                    transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                  />
                  <text
                    x={50}
                    y={20} // Adjust based on position
                    fill="#ffffff"
                    fontSize={textSize / 4} // scale down for SVG 100x100 coord system
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`translate(50, 50) rotate(${centerAngle}) translate(-50, -50)`}
                    style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.8)' }}
                  >
                    {slice.name}
                  </text>
                </motion.g>
              );
            })}
          </svg>
        </div>
        
        {/* Inner Glass Texture */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none z-10 rounded-full"></div>

        {/* Center Hub */}
        <motion.button
          layout
          onClick={spin}
          disabled={isSpinning || items.length === 0}
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-slate-900 shadow-2xl flex items-center justify-center z-20 cursor-pointer group disabled:cursor-not-allowed ${
            centerButtonStyle === 'modern' ? 'bg-slate-950 text-white' :
            centerButtonStyle === 'classic' ? 'bg-gradient-to-b from-slate-800 to-slate-950 text-white' :
            'bg-slate-900 text-white'
          }`}
          style={{
            width: `${config.centerButtonSize}%`,
            height: `${config.centerButtonSize}%`,
          }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        >
          <div className="w-[75%] h-[75%] rounded-full flex items-center justify-center text-white font-black shadow-[0_0_20px_rgba(0,0,0,0.4)] group-hover:scale-110 transition-transform group-disabled:scale-100 group-disabled:opacity-50 overflow-hidden relative"
               style={{ 
                 fontSize: `${textSize * 0.7}px`,
                 backgroundColor: config.centerButtonColor,
                 backgroundImage: config.spinButtonImage ? undefined : `linear-gradient(135deg, ${config.centerButtonColor} 0%, ${config.centerButtonColor}db 100%)`
               }}>
            {config.spinButtonImage && (
              <img src={config.spinButtonImage} alt="Spin Button" className="absolute inset-0 w-full h-full object-cover z-0" />
            )}
            <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{config.spinButtonText}</span>
          </div>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
