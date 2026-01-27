import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Particle, EmotionType, StressItem } from '../types';
import { getHealingWisdom } from '../services/geminiService';

// Emotion configurations
const EMOTION_CONFIG: Record<EmotionType, { 
  colors: string[], 
  label: string, 
  icon: string, 
  bg: string,
  gravity: number,
  instruction: string 
}> = {
  anxiety: { 
    colors: ['#60A5FA', '#3B82F6', '#2563EB', '#93C5FD'], 
    label: '焦虑', 
    icon: '😰',
    bg: 'bg-blue-50',
    gravity: 0.25,
    instruction: '长按 · 积攒压力直至释放'
  },
  anger: { 
    colors: ['#EF4444', '#DC2626', '#B91C1C', '#FCA5A5'], 
    label: '愤怒', 
    icon: '😡',
    bg: 'bg-red-50',
    gravity: 0.35,
    instruction: '连击 · 疯狂点击直到粉碎'
  },
  sadness: { 
    colors: ['#9CA3AF', '#6B7280', '#4B5563', '#D1D5DB'], 
    label: '低落', 
    icon: '😔',
    bg: 'bg-gray-50',
    gravity: 0.08, // Low gravity for "tears/rain" feel
    instruction: '轻触 · 让烦恼随风飘落'
  }
};

// Sound Synthesis
const createAudioContext = () => {
  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  return AudioContext ? new AudioContext() : null;
};

const playSound = (type: 'hit' | 'explode' | 'charging') => {
  const ctx = createAudioContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  if (type === 'hit') {
    // Sharp thud
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc.type = 'square';
    
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    
    osc.connect(gain);
    osc.start(t);
    osc.stop(t + 0.1);
  } else if (type === 'explode') {
    // Noise burst
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    // Low pass filter sweep
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, t);
    filter.frequency.exponentialRampToValueAtTime(100, t + 1);

    gain.gain.setValueAtTime(0.8, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);

    noise.connect(filter);
    filter.connect(gain);
    noise.start(t);
  } else if (type === 'charging') {
    // Rising tone
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.linearRampToValueAtTime(800, t + 2); // 2s charge time simulation
    
    gain.gain.setValueAtTime(0.0, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.1);
    gain.gain.setValueAtTime(0.5, t + 1.9);
    gain.gain.linearRampToValueAtTime(0, t + 2);

    osc.connect(gain);
    osc.start(t);
    osc.stop(t + 2);
    return osc; // Return to allow stopping early
  }
};

const StressShredder: React.FC = () => {
  const [input, setInput] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType>('anger'); // Default to anger for fun
  const [isReady, setIsReady] = useState(false);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [shake, setShake] = useState(false);
  const [history, setHistory] = useState<StressItem[]>([]);
  
  // Interaction State
  const [hp, setHp] = useState(100);
  const [cracks, setCracks] = useState<{id: number, x: number, y: number, r: number}[]>([]);
  const [isCharging, setIsCharging] = useState(false);
  const [chargeProgress, setChargeProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const historyEndRef = useRef<HTMLDivElement>(null);
  
  // Refs for charging logic
  const chargeStartTimeRef = useRef<number>(0);
  const chargeOscillatorRef = useRef<OscillatorNode | null>(null);
  const chargeFrameRef = useRef<number>(0);

  // Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  // Physics Loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gravity = EMOTION_CONFIG[selectedEmotion].gravity;

    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      
      // Update effect lifecycle
      if (p.effectLife && p.effectLife > 0) {
        p.effectLife -= 0.1;
        if (p.effectLife < 0) p.effectLife = 0;
      }

      if (!p.isStatic) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += gravity; // Dynamic gravity based on emotion
        p.vx *= 0.99; // Air resistance
        
        let collision = false;

        // Floor collision
        if (p.y >= canvas.height - p.size) {
          if (Math.abs(p.vy) > 2) collision = true;

          p.y = canvas.height - p.size;
          p.vy *= -0.4; // Bounce
          p.vx *= 0.8; // Friction
          
          if (Math.abs(p.vy) < 0.5 && Math.abs(p.vx) < 0.5) {
            p.isStatic = true;
          }
        }
        
        // Wall collision
        if (p.x <= 0 || p.x >= canvas.width) {
          if (Math.abs(p.vx) > 2) collision = true;
          p.vx *= -0.8;
          p.x = p.x <= 0 ? 0 : canvas.width;
        }

        // Trigger flash effect on hard collision
        if (collision) {
          p.effectLife = 1.0;
        }
      }

      // Draw particle
      ctx.beginPath();
      
      // Apply scale effect
      const scale = p.effectLife ? 1 + p.effectLife * 0.5 : 1;
      ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Apply white flash overlay
      if (p.effectLife && p.effectLife > 0) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = p.effectLife * 0.6;
        ctx.fill();
        ctx.restore();
      }
    }

    if (particlesRef.current.length > 800) {
      particlesRef.current = particlesRef.current.slice(particlesRef.current.length - 800);
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [selectedEmotion]);

  useEffect(() => {
    animate();
    return () => cancelAnimationFrame(animationRef.current);
  }, [animate]);

  const createExplosion = (x: number, y: number) => {
    const intensity = selectedEmotion === 'sadness' ? 80 : 150;
    const speed = selectedEmotion === 'sadness' ? 5 : 15;
    const colors = EMOTION_CONFIG[selectedEmotion].colors;
    
    for (let i = 0; i < intensity; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * speed + 2;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 4 + 2,
        life: 1.0,
        isStatic: false,
        effectLife: 1.0 // Initial flash on spawn
      });
    }
  };

  const handleSubmit = () => {
    if (!input.trim()) return;
    setIsReady(true);
    setHp(selectedEmotion === 'anger' ? 5 : 1); // 5 hits for anger
    setCracks([]);
  };

  const triggerDestruction = async () => {
    playSound('explode');
    
    // Find absolute center of the text box for explosion origin
    const containerRect = containerRef.current?.getBoundingClientRect();
    const boxElement = document.getElementById('stress-box');
    const boxRect = boxElement?.getBoundingClientRect();

    if (containerRect && boxRect) {
      const centerX = boxRect.left + boxRect.width / 2 - containerRect.left;
      const centerY = boxRect.top + boxRect.height / 2 - containerRect.top;
      createExplosion(centerX, centerY);
    }

    // Logic updates
    const currentText = input;
    const currentEmotion = selectedEmotion;
    const newId = Date.now().toString();
    
    setInput('');
    setIsReady(false);
    setIsLoadingAi(true);

    const newItem: StressItem = {
      id: newId,
      text: currentText,
      emotion: currentEmotion,
      timestamp: Date.now()
    };
    setHistory(prev => [...prev, newItem]);

    const wisdom = await getHealingWisdom(currentText, currentEmotion);
    
    setHistory(prev => prev.map(item => 
      item.id === newId ? { ...item, wisdom } : item
    ));
    setIsLoadingAi(false);
  };

  // --- Interaction Handlers ---

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isReady) return;
    // Prevent default to stop text selection on mobile double tap
    // e.preventDefault(); 

    if (selectedEmotion === 'anxiety') {
      // Start Charging
      setIsCharging(true);
      chargeStartTimeRef.current = Date.now();
      // Start charging sound
      const osc = playSound('charging');
      if (osc) chargeOscillatorRef.current = osc as any;

      // Animation loop for charging
      const chargeLoop = () => {
        const elapsed = Date.now() - chargeStartTimeRef.current;
        const progress = Math.min(elapsed / 2000, 1) * 100; // 2 seconds to full
        setChargeProgress(progress);
        
        if (progress >= 100) {
          // Auto explode at max
          if (chargeOscillatorRef.current) {
            chargeOscillatorRef.current.stop();
            chargeOscillatorRef.current = null;
          }
          setIsCharging(false);
          setChargeProgress(0);
          triggerDestruction();
        } else {
          chargeFrameRef.current = requestAnimationFrame(chargeLoop);
        }
      };
      chargeFrameRef.current = requestAnimationFrame(chargeLoop);

    } else if (selectedEmotion === 'anger') {
      // Hit logic
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      const relativeX = ('clientX' in e ? e.clientX : e.touches[0].clientX) - rect.left;
      const relativeY = ('clientY' in e ? e.clientY : e.touches[0].clientY) - rect.top;

      setHp(prev => {
        const newHp = prev - 1;
        playSound('hit');
        setShake(true);
        setTimeout(() => setShake(false), 100);
        
        // Add crack
        setCracks(c => [...c, {
          id: Date.now(),
          x: relativeX,
          y: relativeY,
          r: Math.random() * 360
        }]);

        if (newHp <= 0) {
          triggerDestruction();
          return 0;
        }
        return newHp;
      });
    } else {
      // Sadness - instant but gentle
      triggerDestruction();
    }
  };

  const handleMouseUp = () => {
    if (selectedEmotion === 'anxiety' && isCharging) {
      // Cancel charge if released too early
      setIsCharging(false);
      setChargeProgress(0);
      cancelAnimationFrame(chargeFrameRef.current);
      if (chargeOscillatorRef.current) {
        chargeOscillatorRef.current.stop();
        chargeOscillatorRef.current = null;
      }
    }
  };

  return (
    <div className={`flex flex-col h-full w-full relative overflow-hidden transition-colors duration-500 ${EMOTION_CONFIG[selectedEmotion].bg} select-none`}>
      {/* Background Canvas */}
      <div ref={containerRef} className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      <div className={`z-10 flex flex-col h-full w-full max-w-4xl mx-auto p-4 md:p-6 ${shake ? 'animate-shake' : ''}`}>
        
        {/* Interaction Area */}
        <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
          
          {!isReady && (
            <div className="w-full max-w-xl space-y-6 animate-fade-in-up bg-white/60 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/50">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">烦恼粉碎机</h2>
                <p className="text-slate-500">选择此刻的情绪，然后写下你的烦恼</p>
              </div>

              {/* Emotion Selector */}
              <div className="flex justify-center gap-4">
                {(Object.keys(EMOTION_CONFIG) as EmotionType[]).map((emo) => (
                  <button
                    key={emo}
                    onClick={() => setSelectedEmotion(emo)}
                    className={`flex flex-col items-center p-3 rounded-xl transition-all w-24 border-2 cursor-pointer
                      ${selectedEmotion === emo 
                        ? `border-${EMOTION_CONFIG[emo].colors[1]} bg-white shadow-md scale-110` 
                        : 'border-transparent hover:bg-white/50 grayscale hover:grayscale-0'
                      }`}
                  >
                    <span className="text-2xl mb-1">{EMOTION_CONFIG[emo].icon}</span>
                    <span className="text-xs font-bold text-slate-600">{EMOTION_CONFIG[emo].label}</span>
                  </button>
                ))}
              </div>

              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="这一刻在烦恼什么？写下来..."
                className="w-full h-32 p-4 rounded-xl border-2 border-slate-200 focus:border-slate-400 focus:ring-0 resize-none text-lg bg-white/80 shadow-inner transition-all"
              />
              
              <button 
                onClick={handleSubmit}
                disabled={!input.trim()}
                className={`w-full py-4 text-white rounded-xl font-bold text-lg shadow-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
                  ${selectedEmotion === 'anxiety' ? 'bg-blue-500 hover:bg-blue-600 shadow-blue-200' : ''}
                  ${selectedEmotion === 'anger' ? 'bg-red-500 hover:bg-red-600 shadow-red-200' : ''}
                  ${selectedEmotion === 'sadness' ? 'bg-slate-600 hover:bg-slate-700 shadow-slate-200' : ''}
                `}
              >
                具象化烦恼
              </button>
            </div>
          )}

          {isReady && (
            <div className="relative">
              <div 
                id="stress-box"
                className={`
                  relative bg-white border-4 px-10 py-12 rounded-2xl shadow-2xl transform transition-transform select-none max-w-md break-words text-center cursor-pointer
                  ${selectedEmotion === 'anxiety' ? 'border-blue-500 text-blue-700' : ''}
                  ${selectedEmotion === 'anger' ? 'border-red-500 text-red-700 active:scale-95' : ''}
                  ${selectedEmotion === 'sadness' ? 'border-slate-500 text-slate-700 hover:translate-y-2 transition-transform duration-1000' : ''}
                  ${isCharging ? 'animate-rumble border-red-500' : ''}
                `}
                style={{
                    transform: isCharging ? `scale(${1 - chargeProgress/200}) rotate(${Math.random()*2-1}deg)` : undefined,
                    filter: isCharging ? `brightness(${100 - chargeProgress/2}%)` : undefined
                }}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleMouseDown}
                onTouchEnd={handleMouseUp}
              >
                 <div className="text-3xl font-black relative z-10">{input}</div>
                 
                 {/* Visual Instruction Overlay */}
                 <div className="mt-6 text-xs font-bold uppercase tracking-widest opacity-50 flex items-center justify-center gap-2 z-10">
                    <span>{EMOTION_CONFIG[selectedEmotion].instruction}</span>
                 </div>

                 {/* Cracks Overlay for Anger */}
                 {cracks.map(crack => (
                   <div 
                    key={crack.id}
                    className="absolute w-12 h-12 pointer-events-none z-20"
                    style={{ 
                      top: crack.y - 24, 
                      left: crack.x - 24, 
                      transform: `rotate(${crack.r}deg)` 
                    }}
                   >
                     <svg viewBox="0 0 100 100" className="w-full h-full stroke-slate-800" strokeWidth="3" fill="none">
                       <path d="M50 50 L20 20 M50 50 L80 10 M50 50 L50 90" />
                     </svg>
                   </div>
                 ))}

                 {/* Charge Progress Bar for Anxiety */}
                 {isCharging && (
                   <div className="absolute bottom-0 left-0 h-2 bg-red-500 transition-all duration-75" style={{ width: `${chargeProgress}%` }}></div>
                 )}
              </div>
            </div>
          )}
        </div>

        {/* History Area */}
        <div className="mt-8 relative z-20">
          <div className="bg-white/90 backdrop-blur-md rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.05)] border-t border-white/50 h-64 flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <span className="text-xl">🗑️</span> 心灵废纸篓
              </h3>
              {isLoadingAi && (
                <span className="text-sm text-blue-500 animate-pulse flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  AI 正在清扫...
                </span>
              )}
            </div>
            
            <div className="overflow-y-auto p-4 space-y-4 flex-1 no-scrollbar">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                  <p>这里空空如也</p>
                  <p className="text-sm">就像你此刻的心情一样轻盈</p>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="animate-fade-in text-left group">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                        {EMOTION_CONFIG[item.emotion].label}
                      </span>
                      <span className="text-slate-400 text-xs line-through decoration-slate-300">{item.text}</span>
                    </div>
                    {item.wisdom ? (
                      <div className="bg-green-50/50 p-3 rounded-lg border border-green-100 text-slate-700 text-sm leading-relaxed">
                        <span className="mr-2">🍃</span>{item.wisdom}
                      </div>
                    ) : (
                      <div className="h-8 bg-slate-50 rounded animate-pulse w-3/4"></div>
                    )}
                  </div>
                ))
              )}
              <div ref={historyEndRef} />
            </div>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        @keyframes rumble {
           0% { transform: translate(1px, 1px) rotate(0deg); }
           10% { transform: translate(-1px, -2px) rotate(-1deg); }
           20% { transform: translate(-3px, 0px) rotate(1deg); }
           30% { transform: translate(3px, 2px) rotate(0deg); }
           40% { transform: translate(1px, -1px) rotate(1deg); }
           50% { transform: translate(-1px, 2px) rotate(-1deg); }
           60% { transform: translate(-3px, 1px) rotate(0deg); }
           70% { transform: translate(3px, 1px) rotate(-1deg); }
           80% { transform: translate(-1px, -1px) rotate(1deg); }
           90% { transform: translate(1px, 2px) rotate(0deg); }
           100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .animate-shake { animation: shake 0.15s cubic-bezier(.36,.07,.19,.97) both; }
        .animate-rumble { animation: rumble 0.2s linear infinite; }
      `}</style>
    </div>
  );
};

export default StressShredder;