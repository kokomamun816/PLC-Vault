import React, { useState, useMemo } from 'react';
import { Clock, Calculator, Info, Hash, ArrowRight, Zap, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

type TimerType = 'TMR (100ms)' | 'TMR (10ms)' | 'TMR (1ms)';
type CounterType = 'CNT (16-bit)' | 'CNT (32-bit)';
type TimeUnit = 'ms' | 'sec' | 'min';

export const TimerCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'timer' | 'counter'>('timer');
  
  // Timer State
  const [timerType, setTimerType] = useState<TimerType>('TMR (100ms)');
  const [duration, setDuration] = useState(5000);
  const [unit, setUnit] = useState<TimeUnit>('ms');
  const [timeBase, setTimeBase] = useState(0.1); // 100ms default for T0-T199

  // Counter State
  const [counterType, setCounterType] = useState<CounterType>('CNT (16-bit)');
  const [preset, setPreset] = useState(10);

  const calculatedPreset = useMemo(() => {
    let ms = duration;
    if (unit === 'sec') ms = duration * 1000;
    if (unit === 'min') ms = duration * 60000;
    return Math.floor(ms / (timeBase * 1000));
  }, [duration, unit, timeBase]);

  const timerBehavior = {
    'TMR (100ms)': {
      title: "100ms General Timer",
      desc: "Standard timer for DVP series (T0-T199). Increments every 100ms when the rung is active. Contact T closes when current value reaches preset K.",
      bits: ["T Contact: Closes at PV >= SV", "K: Preset Constant", "PV: Present Value"]
    },
    'TMR (10ms)': {
      title: "10ms High Speed Timer",
      desc: "High resolution timer (T200-T239). Increments every 10ms. Used for more precise timing requirements.",
      bits: ["T Contact: Closes at PV >= SV", "K: Preset Constant", "PV: Present Value"]
    },
    'TMR (1ms)': {
      title: "1ms Ultra High Speed",
      desc: "Highest resolution timer (T240-T245). Increments every 1ms. Note: These are often retentive in certain Delta models.",
      bits: ["T Contact: Closes at PV >= SV", "K: Preset Constant", "PV: Present Value"]
    }
  };

  const counterBehavior = {
    'CNT (16-bit)': {
      title: "16-Bit Up Counter",
      desc: "Standard counter (C0-C199). Increments on each false-to-true transition. Range: 0 to 32,767.",
      bits: ["C Contact: Closes at PV >= SV", "RST: Required to clear", "K: Preset Constant"]
    },
    'CNT (32-bit)': {
      title: "32-Bit Up/Down Counter",
      desc: "High capacity counter (C200-C234). Can count up or down based on special M-relays. Range: -2,147,483,648 to 2,147,483,647.",
      bits: ["C Contact: Closes at PV >= SV", "DCNT: Instruction used", "High Speed Support"]
    }
  };

  return (
    <div className="flex flex-col h-full min-h-[600px] bg-[#E4E3E0]">
      {/* Header */}
      <div className="p-6 border-b border-[#141414] bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif italic text-3xl text-[#141414] font-bold">Parameter Calculator</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">Industrial Timing & Counting Logic</p>
        </div>

        <div className="flex items-center gap-2 bg-[#141414]/5 p-1 rounded">
          <button 
            onClick={() => setActiveTab('timer')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-all",
              activeTab === 'timer' ? "bg-[#141414] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "hover:bg-[#141414]/5"
            )}
          >
            <Clock size={14} />
            Timers
          </button>
          <button 
            onClick={() => setActiveTab('counter')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-all",
              activeTab === 'counter' ? "bg-[#141414] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "hover:bg-[#141414]/5"
            )}
          >
            <Hash size={14} />
            Counters
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border-2 border-[#141414] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] space-y-6">
              <h3 className="font-mono text-xs uppercase tracking-widest font-bold border-b-2 border-[#141414]/10 pb-2 text-[#141414]">Configuration</h3>
              
              {activeTab === 'timer' ? (
                <>
                  <div className="space-y-3">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/70 font-bold">Instruction Type</label>
                    <div className="grid grid-cols-1 gap-2">
                      {(['TMR (100ms)', 'TMR (10ms)', 'TMR (1ms)'] as TimerType[]).map(t => (
                        <button
                          key={t}
                          onClick={() => {
                            setTimerType(t);
                            if (t === 'TMR (100ms)') setTimeBase(0.1);
                            if (t === 'TMR (10ms)') setTimeBase(0.01);
                            if (t === 'TMR (1ms)') setTimeBase(0.001);
                          }}
                          className={cn(
                            "py-3 border-2 font-mono text-xs font-bold transition-all",
                            timerType === t ? "bg-[#141414] text-white border-[#141414]" : "bg-white border-[#141414]/20 hover:border-[#141414]"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/70 font-bold">Target Duration</label>
                    <div className="flex gap-2">
                      <input 
                        type="number"
                        value={duration}
                        onChange={(e) => setDuration(Math.max(0, parseInt(e.target.value) || 0))}
                        className="flex-1 p-4 border-2 border-[#141414] font-mono text-base font-bold focus:outline-none focus:bg-[#141414]/5"
                      />
                      <select 
                        value={unit}
                        onChange={(e) => setUnit(e.target.value as TimeUnit)}
                        className="w-24 p-4 border-2 border-[#141414] font-mono text-xs font-bold uppercase bg-white focus:outline-none"
                      >
                        <option value="ms">ms</option>
                        <option value="sec">sec</option>
                        <option value="min">min</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block font-mono text-[9px] uppercase tracking-widest text-[#141414]/60">Time Base (Resolution)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[0.001, 0.01, 1.0].map(base => (
                        <button
                          key={base}
                          onClick={() => setTimeBase(base)}
                          className={cn(
                            "py-2 border border-[#141414] font-mono text-[10px] transition-all",
                            timeBase === base ? "bg-[#141414] text-white" : "hover:bg-[#141414]/5"
                          )}
                        >
                          {base}s
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-3">
                    <label className="block font-mono text-[9px] uppercase tracking-widest text-[#141414]/60">Instruction Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['CNT (16-bit)', 'CNT (32-bit)'] as CounterType[]).map(t => (
                        <button
                          key={t}
                          onClick={() => setCounterType(t)}
                          className={cn(
                            "py-2 border border-[#141414] font-mono text-[10px] transition-all",
                            counterType === t ? "bg-[#141414] text-white" : "hover:bg-[#141414]/5"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block font-mono text-[9px] uppercase tracking-widest text-[#141414]/60">Preset Value (PRE)</label>
                    <input 
                      type="number"
                      value={preset}
                      onChange={(e) => setPreset(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-3 border border-[#141414] font-mono text-sm focus:outline-none focus:ring-1 focus:ring-[#141414]"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="bg-[#141414] text-white p-6 shadow-[8px_8px_0px_0px_rgba(255,99,33,0.2)]">
              <p className="font-mono text-[10px] uppercase tracking-widest opacity-60 mb-2 font-bold">Resulting Parameter</p>
              <div className="flex items-baseline gap-2">
                <span className="font-serif italic text-6xl font-bold text-[#FF6321]">
                  {activeTab === 'timer' ? calculatedPreset : preset}
                </span>
                <span className="font-mono text-sm opacity-80 uppercase font-bold">
                  {activeTab === 'timer' ? 'Preset Units' : 'Counts'}
                </span>
              </div>
              <div className="mt-6 pt-4 border-t border-white/20 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-widest opacity-60 font-bold">Logic Reference</p>
                <div className="flex items-center gap-2 text-xs font-mono font-bold">
                  <Zap size={14} className="text-[#FF6321]" />
                  <span>{activeTab === 'timer' ? `Example: TMR T0 K${calculatedPreset}` : `Example: CNT C0 K${preset}`}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Behavior & Explanation */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border-2 border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)] h-full">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-[#141414] text-white shadow-[4px_4px_0px_0px_rgba(255,99,33,1)]">
                  <Info size={20} />
                </div>
                <h3 className="font-serif italic text-3xl font-bold text-[#141414]">
                  {activeTab === 'timer' ? timerBehavior[timerType].title : counterBehavior[counterType].title}
                </h3>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#141414]/70 font-bold">Functional Description</p>
                  <p className="text-base leading-relaxed text-[#141414] font-mono font-medium">
                    {activeTab === 'timer' ? timerBehavior[timerType].desc : counterBehavior[counterType].desc}
                  </p>
                </div>

                <div className="space-y-4">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#141414]/70 font-bold">Status Bits</p>
                  <div className="grid grid-cols-1 gap-3">
                    {(activeTab === 'timer' ? timerBehavior[timerType].bits : counterBehavior[counterType].bits).map((bit, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 bg-[#141414]/5 border-2 border-[#141414]/10 hover:border-[#141414]/30 transition-all">
                        <div className="w-2 h-2 rounded-full bg-[#FF6321]"></div>
                        <span className="font-mono text-xs uppercase tracking-tight font-bold text-[#141414]">{bit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Timing Diagram Visualization (Simplified) */}
                <div className="space-y-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold">Timing Diagram (Conceptual)</p>
                  <div className="p-4 bg-[#141414] rounded border border-[#141414] font-mono text-[8px] text-white/40 space-y-4 overflow-hidden">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-8">IN:</span>
                        <div className="flex-1 h-3 flex items-end">
                          <div className="h-[1px] w-4 bg-white/20"></div>
                          <div className="h-full w-20 bg-green-500/40 border-l border-r border-green-500"></div>
                          <div className="h-[1px] flex-1 bg-white/20"></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-8">OUT:</span>
                        <div className="flex-1 h-3 flex items-end">
                          <div className="h-[1px] w-12 bg-white/20"></div>
                          <div className="h-full w-12 bg-[#FF6321]/40 border-l border-r border-[#FF6321]"></div>
                          <div className="h-[1px] flex-1 bg-white/20"></div>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between border-t border-white/5 pt-2">
                      <span>0ms</span>
                      <span>PRESET</span>
                      <span>RESET</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 bg-white border-t border-[#141414] flex items-center gap-4">
        <AlertCircle size={16} className="text-[#FF6321]" />
        <p className="font-mono text-[9px] uppercase tracking-widest text-[#141414]/60">
          {activeTab === 'timer' 
            ? "Note: Timer accuracy depends on the PLC scan time. Very small presets may be affected by scan jitter."
            : "Note: Counters are retentive. They will keep their value even if power is lost, unless a Reset (RES) is triggered."}
        </p>
      </div>
    </div>
  );
};
