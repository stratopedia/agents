import React, { useState, useEffect, useRef } from 'react';
import { 
  CloudSnow, 
  Wind, 
  Settings, 
  Terminal, 
  Activity, 
  Cpu, 
  Thermometer, 
  Database, 
  Play, 
  Info,
  Clock,
  Layers,
  Sparkles,
  RefreshCw,
  Gauge
} from 'lucide-react';

interface Particle {
  id: string;
  type: 'snow' | 'balloon';
  left: number; // percentage (0 - 100)
  size: number; // custom base size (medium)
  color?: string; // balloon background color
  speed: number; // duration of animation in seconds
}

export default function App() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [gravity, setGravity] = useState<number>(9.81);
  const [density, setDensity] = useState<number>(1.225);
  const [releaseInterval, setReleaseInterval] = useState<number>(150); // ms between spawns
  const [coreTemp, setCoreTemp] = useState<number>(34.2);
  const [cpuLoad, setCpuLoad] = useState<number>(14.2);
  const [stationId, setStationId] = useState<string>("88-ALPHA");
  const [chamberName, setChamberName] = useState<string>("Simulation Chamber B");
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'TELEMETRY' | 'DIAGNOSTICS'>('DASHBOARD');

  // Activity sequences tracker
  const [snowActive, setSnowActive] = useState<boolean>(false);
  const [snowTimeLeft, setSnowTimeLeft] = useState<number>(0);
  const [balloonActive, setBalloonActive] = useState<boolean>(false);
  const [balloonTimeLeft, setBalloonTimeLeft] = useState<number>(0);

  const logEndRef = useRef<HTMLDivElement>(null);

  // Helper helper to append logs with standard timestamps
  const addLog = (message: string) => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev, `[${time}] ${message}`]);
  };

  // Initial boot sequences
  useEffect(() => {
    addLog("SYSTEM: Atmos Control Master mainframe initialized.");
    addLog("SYSTEM: Telemetry handshake with secondary relay OK.");
    addLog("SYSTEM: Particle emitter nozzle alignment confirmed.");
    addLog("SYSTEM: Core sensors state: ONLINE & STANDBY.");
    addLog(`SYSTEM: Simulation preset aligned with default gravity: 9.81 m/s².`);
  }, []);

  // System status oscillation simulation (temperature & CPU)
  useEffect(() => {
    const timer = setInterval(() => {
      setCoreTemp(prev => {
        const delta = (Math.random() - 0.5) * 0.4;
        return parseFloat((prev + delta).toFixed(1));
      });
      setCpuLoad(prev => {
        const isSpike = Math.random() > 0.85;
        const delta = isSpike ? (Math.random() * 5) : ((Math.random() - 0.5) * 0.8);
        const next = prev + delta;
        return parseFloat(Math.max(5, Math.min(95, next)).toFixed(1));
      });
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  // Scroll logs container to bottom when logs are updated
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Handle countdown timers
  useEffect(() => {
    let internalSnowTimer: NodeJS.Timeout;
    if (snowActive) {
      internalSnowTimer = setInterval(() => {
        setSnowTimeLeft(prev => {
          if (prev <= 0.1) {
            clearInterval(internalSnowTimer);
            return 0;
          }
          return parseFloat((prev - 0.1).toFixed(1));
        });
      }, 100);
    }
    return () => clearInterval(internalSnowTimer);
  }, [snowActive]);

  useEffect(() => {
    let internalBalloonTimer: NodeJS.Timeout;
    if (balloonActive) {
      internalBalloonTimer = setInterval(() => {
        setBalloonTimeLeft(prev => {
          if (prev <= 0.1) {
            clearInterval(internalBalloonTimer);
            return 0;
          }
          return parseFloat((prev - 0.1).toFixed(1));
        });
      }, 100);
    }
    return () => clearInterval(internalBalloonTimer);
  }, [balloonActive]);

  // TRIGGER EFFECT: SNOWFLAKES
  const triggerSnow = () => {
    if (snowActive) {
      addLog("WARNING: Snowflake sequence already active. Trigger ignored.");
      return;
    }

    addLog(`TRIGGER: Snowflake sequence launched. Emitter frequency: ${releaseInterval}ms. Duration: 5s.`);
    setSnowActive(true);
    setSnowTimeLeft(5.0);

    const startTime = Date.now();
    const duration = 5000; // 5 seconds of spawning

    // Create periodic interval generator
    const spawnInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        clearInterval(spawnInterval);
        setSnowActive(false);
        addLog("SEQUENCE: Snowflake release mechanism completed. Active particles settling...");
        
        // Final standby log after particles have cleared animation window
        setTimeout(() => {
          addLog("SYSTEM: Snowflake precipitation cycle complete. Status: Idle.");
        }, 4500);
        return;
      }

      // Generate a snowflake particle
      // Crisp larger sizing so the exquisite SVG crystal structure details are fully visible
      const particleId = Math.random().toString(36).substring(2, 9);
      const size = 32 + Math.random() * 14; 
      
      // Calculate speed based on user custom gravity
      // Standard gravity 9.81 triggers standard speed 4.5 seconds.
      // Higher gravity makes them fall faster (e.g. 2.0s), lower makes them float down (e.g. 10.0s)
      const rawSpeed = 4.5 * (9.81 / gravity);
      const speed = Math.max(1.2, Math.min(11.0, rawSpeed));

      const newParticle: Particle = {
        id: particleId,
        type: 'snow',
        left: 3 + Math.random() * 94, // between 3% and 97% grid width
        size,
        speed
      };

      setParticles(prev => [...prev, newParticle]);

      // Automatic garbage collection for this specific particle after its individual animation completes
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== particleId));
      }, speed * 1000 + 100);

    }, releaseInterval);
  };

  // TRIGGER EFFECT: BALLOONS
  const triggerBalloons = () => {
    if (balloonActive) {
      addLog("WARNING: Balloon sequence already active. Trigger ignored.");
      return;
    }

    addLog(`TRIGGER: Helium Balloon launcher activated. Velocity tuned to air density: ${density} kg/m³.`);
    setBalloonActive(true);
    setBalloonTimeLeft(5.0);

    const startTime = Date.now();
    const duration = 5000; // 5 seconds of launch window

    const balloonColors = [
      '#f43f5e', // Hot pink-red
      '#3b82f6', // Cyber blue
      '#eab308', // Radiant gold
      '#a855f7', // Electric purple
      '#22c55e', // Poison green
      '#f97316'  // Sunset orange
    ];

    const spawnInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        clearInterval(spawnInterval);
        setBalloonActive(false);
        addLog("SEQUENCE: Balloon release window closed. Tracking remaining ascents...");

        setTimeout(() => {
          addLog("SYSTEM: Balloon atmospheric dispersion complete. Workspace clear.");
        }, 4500);
        return;
      }

      // Generate a balloon particle
      // Standard medium size width 28px, height 38px, with slight variations
      const particleId = Math.random().toString(36).substring(2, 9);
      const left = 5 + Math.random() * 90; // 5% to 95% position
      const size = 26 + Math.random() * 6; // ~29px average width
      
      // Calculate speed based on customized atmospheric density
      // Standard density 1.225 triggers standard speed 4.5 seconds.
      // High density causes greater buoyancy, causing them to float up faster!
      // Low density causes slow sluggish ascent
      const rawSpeed = 4.5 * (1.225 / density);
      const speed = Math.max(1.5, Math.min(10.0, rawSpeed));
      
      const randomColor = balloonColors[Math.floor(Math.random() * balloonColors.length)];

      const newParticle: Particle = {
        id: particleId,
        type: 'balloon',
        left,
        size,
        color: randomColor,
        speed
      };

      setParticles(prev => [...prev, newParticle]);

      // Garbage clean up for this particle after rise duration
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== particleId));
      }, speed * 1000 + 100);

    }, releaseInterval);
  };

  // Reset or clear parameters back to defaults
  const resetParameters = () => {
    setGravity(9.81);
    setDensity(1.225);
    setReleaseInterval(150);
    addLog("SYSTEM: Reset command received. Parameters reverted to standard environment levels.");
  };

  // Clear system log entries
  const clearLogs = () => {
    setLogs([]);
    setTimeout(() => {
      addLog("SYSTEM: Terminal session logs cleared by overseer.");
    }, 50);
  };

  return (
    <div id="root-container" className="h-screen w-screen bg-slate-950 text-slate-300 font-sans flex flex-col overflow-hidden select-none">
      
      {/* 1. Header/Navigation Bar */}
      <header id="header-nav" className="h-14 bg-slate-900 border-b border-slate-800 flex items-center px-6 justify-between shrink-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center text-white font-black text-xs shadow-inner animate-pulse">
            ★
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs text-blue-400 font-bold tracking-tight">ATMOS CONTROL v4.0.2</span>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest">ATMOSPHERIC CHAMBER INTERFACE</span>
          </div>
          <div className="h-6 w-px bg-slate-800 mx-3 hidden sm:block" />
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-mono">STATION ID:</span>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/50">
              {stationId}
            </span>
          </div>
        </div>

        {/* Mock Tabs */}
        <div className="flex gap-1 bg-slate-950 p-1 rounded-md border border-slate-800/80">
          {(['DASHBOARD', 'TELEMETRY', 'DIAGNOSTICS'] as const).map(tab => (
            <button
              key={tab}
              id={`tab-btn-${tab.toLowerCase()}`}
              onClick={() => {
                setActiveTab(tab);
                addLog(`VIEW: Transferred monitoring focus to ${tab} tab.`);
              }}
              className={`px-3 py-1 text-[10px] font-bold tracking-wider rounded transition-all transition-duration-150 ${
                activeTab === tab 
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-800/60' 
                  : 'text-slate-500 hover:text-slate-300 border border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* 2. Main Space Breakdown */}
      <div id="main-frame" className="flex flex-1 overflow-hidden">
        
        {/* Left Sidebar */}
        <aside id="sidebar-panel" className="w-72 bg-slate-900/60 border-r border-slate-800/80 p-5 shrink-0 flex flex-col justify-between overflow-y-auto custom-scrollbar bg-gradient-to-b from-slate-900/70 to-slate-950/80">
          
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Settings size={13} className="text-blue-400 animate-spin" style={{ animationDuration: '6s' }} />
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Simulation Parameters
                </h3>
              </div>
              
              <div className="space-y-4">
                
                {/* Gravity Slider */}
                <div id="cfg-gravity" className="p-3 bg-slate-950/60 rounded-md border border-slate-800/60 hover:border-slate-700/60 transition-colors">
                  <div className="flex justify-between items-center text-[10px] mb-2">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Gauge size={11} className="text-amber-500" />
                      SYSTEM GRAVITY
                    </span>
                    <span className="text-blue-400 font-mono text-[11px] font-bold">
                      {gravity.toFixed(2)} m/s²
                    </span>
                  </div>
                  <input
                    id="gravity-slider"
                    type="range"
                    min="1.00"
                    max="22.00"
                    step="0.05"
                    value={gravity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setGravity(val);
                      if (Math.abs(val - 9.81) < 0.1) {
                        addLog(`SYSTEM: Gravity reset to Earth standard (9.81 m/s²).`);
                      } else {
                        addLog(`SYSTEM: Gravity tweaked to ${val.toFixed(2)} m/s² (${(val/9.81).toFixed(1)}G).`);
                      }
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1.5 font-mono">
                    <span>1.0 G</span>
                    <span 
                      className="cursor-pointer hover:text-blue-400 font-bold" 
                      onClick={() => {
                        setGravity(9.81);
                        addLog(`SYSTEM: Parameter forced to Earth normal (9.81 m/s²).`);
                      }}
                    >
                      9.81 (EARTH)
                    </span>
                    <span>22.0 G</span>
                  </div>
                </div>

                {/* Air Density Slider */}
                <div id="cfg-density" className="p-3 bg-slate-950/60 rounded-md border border-slate-800/60 hover:border-slate-700/60 transition-colors">
                  <div className="flex justify-between items-center text-[10px] mb-2">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Wind size={11} className="text-sky-400" />
                      ATMOSPHERE DENSITY
                    </span>
                    <span className="text-blue-400 font-mono text-[11px] font-bold">
                      {density.toFixed(3)} kg/m³
                    </span>
                  </div>
                  <input
                    id="density-slider"
                    type="range"
                    min="0.100"
                    max="3.000"
                    step="0.025"
                    value={density}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setDensity(val);
                      addLog(`SYSTEM: Chamber air density recalibrated: ${val.toFixed(3)} kg/m³.`);
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1.5 font-mono">
                    <span>0.1 (Vapor)</span>
                    <span 
                      className="cursor-pointer hover:text-blue-400 font-bold" 
                      onClick={() => {
                        setDensity(1.225);
                        addLog(`SYSTEM: Density aligned to Earth STP (1.225 kg/m³).`);
                      }}
                    >
                      1.225 (STD)
                    </span>
                    <span>3.0 (Dense)</span>
                  </div>
                </div>

                {/* Particle Spawn Interval Slider */}
                <div id="cfg-rate" className="p-3 bg-slate-950/60 rounded-md border border-slate-800/60 hover:border-slate-700/60 transition-colors">
                  <div className="flex justify-between items-center text-[10px] mb-2">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Layers size={11} className="text-indigo-400" />
                      EMISSION FREQUENCY
                    </span>
                    <span className="text-blue-400 font-mono text-[11px] font-bold">
                      Every {releaseInterval} ms
                    </span>
                  </div>
                  <input
                    id="release-interval-slider"
                    type="range"
                    min="80"
                    max="450"
                    step="10"
                    value={releaseInterval}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setReleaseInterval(val);
                      addLog(`SYSTEM: Dynamic emitter spawn interval updated to ${val}ms.`);
                    }}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1.5 font-mono">
                    <span>Fast (80ms)</span>
                    <span>Slow (450ms)</span>
                  </div>
                </div>

              </div>

              {/* Utility Restore Button */}
              <button 
                id="reset-presets-btn"
                onClick={resetParameters}
                className="mt-3 w-full py-1.5 text-[10px] font-mono text-slate-400 hover:text-white bg-slate-950/80 rounded border border-slate-800 hover:border-slate-700 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
              >
                <RefreshCw size={10} className="text-slate-400" />
                RESTORE CHAMBER PRESETS
              </button>
            </div>

            {/* Simulated Live States */}
            <div id="diagnostic-states" className="space-y-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Environmental Status</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 border border-slate-800 rounded bg-slate-950/30">
                  <div className="text-[9px] text-slate-500 font-mono">CHAMBER TEMP</div>
                  <div className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1 mt-0.5">
                    <Thermometer size={10} className="text-rose-400" />
                    {coreTemp} °C
                  </div>
                </div>
                <div className="p-2 border border-slate-800 rounded bg-slate-950/30">
                  <div className="text-[9px] text-slate-500 font-mono">CPU WORKLOAD</div>
                  <div className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1 mt-0.5">
                    <Cpu size={10} className="text-indigo-400 animate-pulse" />
                    {cpuLoad}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* System Terminal Logs */}
          <div id="logs-container" className="mt-6 flex flex-col flex-1 min-h-[160px] max-h-[300px] border-t border-slate-800 pt-4 justify-end">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <Terminal size={11} className="text-slate-400" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Live System Logs
                </span>
              </div>
              <button 
                id="clear-logs-btn"
                onClick={clearLogs}
                className="text-[9px] text-slate-500 hover:text-rose-400 font-mono uppercase bg-slate-950 px-1.5 py-0.5 rounded border border-slate-900 transition-colors"
                title="Flush console buffer"
              >
                Flush
              </button>
            </div>

            <div id="console-logs-box" className="flex-1 bg-slate-950 rounded border border-slate-900 p-2.5 font-mono text-[9px] text-slate-400 overflow-y-auto custom-scrollbar space-y-1.5 select-text h-40">
              {logs.map((log, index) => {
                let colorClass = 'text-slate-400';
                if (log.includes('TRIGGER:')) colorClass = 'text-blue-400 font-bold';
                else if (log.includes('SEQUENCE:')) colorClass = 'text-amber-400';
                else if (log.includes('SYSTEM:')) colorClass = 'text-slate-500';
                else if (log.includes('WARNING:')) colorClass = 'text-rose-400 font-bold';
                else if (log.includes('VIEW:')) colorClass = 'text-purple-400';
                return (
                  <div key={index} className={`${colorClass} leading-relaxed break-all`}>
                    {log}
                  </div>
                );
              })}
              <div ref={logEndRef} />
            </div>
          </div>
        </aside>

        {/* Right Active Simulation Chamber */}
        <main id="simulation-viewport" className="flex-1 flex flex-col relative bg-slate-950">
          
          <div id="particle-container" className="flex-1 grid-bg relative overflow-hidden bg-[#090d16] flex items-center justify-center">
            
            {/* Ambient Title Overlay / Watermark */}
            <div className="absolute top-6 left-6 p-4 px-5 bg-slate-900/80 backdrop-blur border border-slate-800/80 rounded-lg shadow-2xl z-20 pointer-events-none">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                <span className="text-[9px] text-slate-500 uppercase font-mono tracking-widest">{chamberName}</span>
              </div>
              <div className="text-lg font-light text-white tracking-wide">
                Ambient Environmental Chamber
              </div>
              <div className="flex gap-4 mt-2 pt-2 border-t border-slate-800/60 text-[10px] text-slate-400 font-mono">
                <div>Active Particles: <span className="text-blue-400 font-bold">{particles.length}</span></div>
                <div>Chamber Integrity: <span className="text-emerald-400 font-bold">100% SECURE</span></div>
              </div>
            </div>

            {/* Dynamic Interactive Sequence Stat Overlays */}
            {(snowActive || balloonActive) && (
              <div className="absolute top-6 right-6 flex flex-col gap-2 z-20 pointer-events-none">
                {snowActive && (
                  <div className="bg-slate-900/90 backdrop-blur border border-blue-500/30 px-3 py-1.5 rounded text-[10px] flex items-center gap-3 shadow-lg">
                    <CloudSnow size={12} className="text-blue-400 animate-bounce" />
                    <div>
                      <div className="text-slate-400 font-bold font-mono">PRECIPITATING SNOW</div>
                      <div className="text-[10px] text-slate-500">Duration left: <span className="text-blue-400 font-bold">{snowTimeLeft.toFixed(1)}s</span></div>
                    </div>
                  </div>
                )}
                {balloonActive && (
                  <div className="bg-slate-900/90 backdrop-blur border border-rose-500/30 px-3 py-1.5 rounded text-[10px] flex items-center gap-3 shadow-lg">
                    <Sparkles size={12} className="text-rose-400 animate-spin" />
                    <div>
                      <div className="text-slate-400 font-bold font-mono">FLOATATION ACTIVE</div>
                      <div className="text-[10px] text-slate-500">Duration left: <span className="text-rose-400 font-bold">{balloonTimeLeft.toFixed(1)}s</span></div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Instruction tooltip when chamber is clear */}
            {particles.length === 0 && (
              <div className="flex flex-col items-center justify-center p-6 text-center max-w-sm pointer-events-none opacity-40 hover:opacity-60 transition-opacity z-10">
                <Info size={40} className="text-slate-500 mb-3 stroke-1" />
                <h4 className="text-sm font-semibold tracking-wide text-slate-300">Awaiting Environmental Command</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Trigger the Snowflakes or Balloons injectors from the physical footer panel below to initiate custom particle physics.
                </p>
              </div>
            )}

            {/* Dynamic Rendering of Particle Collection */}
            {particles.map(p => {
              if (p.type === 'snow') {
                return (
                  <div
                    key={p.id}
                    id={`snow-${p.id}`}
                    className="snowflake"
                    style={{
                      left: `${p.left}%`,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      animationName: 'fall',
                      animationDuration: `${p.speed}s`,
                    }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
                    >
                      {/* 6 radial symmetrical rotated branches */}
                      {[0, 60, 120, 180, 240, 300].map(angle => (
                        <g key={angle} transform={`rotate(${angle} 50 50)`}>
                          {/* Main stalk with detailed double stroke outline */}
                          <line x1="50" y1="50" x2="50" y2="10" stroke="#0c1e31" strokeWidth="6.5" strokeLinecap="round" />
                          <line x1="50" y1="50" x2="50" y2="10" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" />
                          
                          {/* Top pair of decorative V-twigs pointing outward */}
                          <path d="M50,22 L36,12 M50,22 L64,12" stroke="#0c1e31" strokeWidth="6.5" strokeLinecap="round" fill="none" />
                          <path d="M50,22 L36,12 M50,22 L64,12" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" fill="none" />
                          
                          {/* Middle pair of V-twigs pointing outward */}
                          <path d="M50,34 L28,18 M50,34 L72,18" stroke="#0c1e31" strokeWidth="6.5" strokeLinecap="round" fill="none" />
                          <path d="M50,34 L28,18 M50,34 L72,18" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" fill="none" />

                          {/* Bottom pair of V-twigs pointing outward */}
                          <path d="M50,46 L34,34 M50,46 L66,34" stroke="#0c1e31" strokeWidth="6.5" strokeLinecap="round" fill="none" />
                          <path d="M50,46 L34,34 M50,46 L66,34" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" fill="none" />
                        </g>
                      ))}
                      
                      {/* Central crystal cluster cap structure */}
                      <circle cx="50" cy="50" r="12" fill="#7dd3fc" stroke="#0c1e31" strokeWidth="5" />
                      <circle cx="50" cy="50" r="6" fill="#e0f2fe" />
                    </svg>
                  </div>
                );
              } else {
                return (
                  <div
                    key={p.id}
                    id={`balloon-${p.id}`}
                    className="balloon"
                    style={{
                      left: `${p.left}%`,
                      width: `${p.size}px`,
                      height: `${p.size * 1.33}px`,
                      backgroundColor: p.color,
                      color: p.color, // currentColor boundary link
                      animationName: 'rise',
                      animationDuration: `${p.speed}s`,
                    }}
                  >
                    <div className="balloon-string" />
                  </div>
                );
              }
            })}

          </div>

          {/* 3. Physical Action Footer Control Deck */}
          <footer id="control-footer-deck" className="h-20 bg-slate-900 border-t border-slate-800 flex items-center px-8 justify-between shrink-0 z-30 shadow-2xl">
            <div className="flex items-center gap-4">
              
              {/* Snowflakes sequence button */}
              <button
                id="trigger-snow-btn"
                onClick={triggerSnow}
                disabled={snowActive}
                className={`group px-6 py-2.5 text-xs font-bold rounded shadow-lg transition-all duration-200 uppercase tracking-widest flex items-center gap-2.5 active:scale-[0.97] ${
                  snowActive 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' 
                    : 'bg-white text-slate-950 hover:bg-slate-200 border border-transparent cursor-pointer'
                }`}
              >
                <CloudSnow size={13} className={`transition-transform ${snowActive ? 'animate-spin' : 'group-hover:rotate-12'}`} />
                Snowflakes
              </button>

              {/* Balloons sequence button */}
              <button
                id="trigger-balloons-btn"
                onClick={triggerBalloons}
                disabled={balloonActive}
                className={`group px-6 py-2.5 text-xs font-bold rounded shadow-lg transition-all duration-200 uppercase tracking-widest flex items-center gap-2.5 active:scale-[0.97] ${
                  balloonActive 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' 
                    : 'bg-blue-600 text-white hover:bg-blue-500 cursor-pointer shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                }`}
              >
                <Sparkles size={13} className={`transition-transform ${balloonActive ? 'animate-bounce' : 'group-hover:scale-110'}`} />
                Balloons
              </button>

            </div>

            {/* Static Telemetry Meters inside page margins */}
            <div className="hidden md:flex items-center gap-6 text-right">
              <div className="flex items-center gap-3">
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold tracking-wider">ACTIVE CYCLES</span>
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {snowActive ? 'SNOWING' : balloonActive ? 'LAUNCHING' : 'STANDBY'}
                  </span>
                </div>
                <div className="h-5 w-px bg-slate-800" />
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold tracking-wider">PRESSURE METRIC</span>
                  <span className="text-xs font-mono font-bold text-sky-400">{(density * 101.3).toFixed(1)} kPa</span>
                </div>
              </div>
            </div>
          </footer>

        </main>
      </div>

    </div>
  );
}
