import React, { useState, useEffect } from 'react';
import { Layout, Activity, Thermometer, Droplets, Zap, AlertCircle, Power, Settings, Bell } from 'lucide-react';

export const SCADAViz: React.FC = () => {
  const [temp, setTemp] = useState(45.5);
  const [level, setLevel] = useState(72);
  const [pumpStatus, setPumpStatus] = useState(false);
  const [valveStatus, setValveStatus] = useState(false);
  const [motorSpeed, setMotorSpeed] = useState(0);
  const [pressure, setPressure] = useState(2.4);
  const [alarms, setAlarms] = useState<string[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTemp(t => {
        const next = t + (pumpStatus ? -0.2 : 0.1) + (Math.random() - 0.5) * 0.2;
        return Math.min(100, Math.max(20, next));
      });
      setPressure(p => {
        const target = pumpStatus ? 4.2 : 0.5;
        return p + (target - p) * 0.1 + (Math.random() - 0.5) * 0.05;
      });
      if (pumpStatus) {
        setLevel(l => Math.max(0, l - 0.5));
      } else if (valveStatus) {
        setLevel(l => Math.min(100, l + 0.8));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [pumpStatus, valveStatus]);

  useEffect(() => {
    const newAlarms = [];
    if (temp > 80) newAlarms.push('CRITICAL: HIGH TEMPERATURE');
    if (level < 10) newAlarms.push('WARNING: LOW TANK LEVEL');
    if (pressure > 5) newAlarms.push('ALARM: OVERPRESSURE');
    setAlarms(newAlarms);
  }, [temp, level, pressure]);

  return (
    <div className="p-8 bg-[#151619] text-white h-full min-h-[700px] flex flex-col font-mono">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#FF6321] rounded shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
            <Layout className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm uppercase tracking-widest font-bold text-white">Delta HMI Visualizer</h2>
            <p className="text-[10px] text-white/60 uppercase tracking-widest font-bold mt-0.5">Node: DVP-ES2-01 | IP: 192.168.1.50</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[8px] text-green-400 uppercase tracking-widest">PLC Online</span>
          </div>
          <Activity className="w-5 h-5 text-green-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
        {/* Process View */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white/5 border border-white/10 p-8 relative min-h-[400px] flex items-center justify-around">
            {/* Tank */}
            <div className="relative group">
              <div className="absolute -top-8 left-0 right-0 text-center text-xs text-white/80 uppercase font-bold tracking-wider">Storage Tank</div>
              <div className="w-40 h-64 border-x-4 border-b-4 border-white/30 rounded-b-xl relative overflow-hidden bg-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
                <div 
                  className="absolute bottom-0 left-0 w-full bg-blue-500/60 transition-all duration-1000 ease-in-out"
                  style={{ height: `${level}%` }}
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-300 animate-pulse" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl font-black text-white drop-shadow-md">{level.toFixed(0)}%</span>
                </div>
              </div>
              {/* Valve Indicator */}
              <div className={`absolute -right-12 top-1/2 -translate-y-1/2 w-8 h-8 rounded border-2 flex items-center justify-center transition-colors ${valveStatus ? 'bg-green-500 border-green-400' : 'bg-red-500/20 border-red-500/40'}`}>
                <Settings className={`w-4 h-4 ${valveStatus ? 'animate-spin' : ''}`} />
              </div>
            </div>

            {/* Boiler/Motor */}
            <div className="relative">
              <div className="absolute -top-8 left-0 right-0 text-center text-xs text-white/80 uppercase font-bold tracking-wider">Process Motor</div>
              <div className={`w-48 h-48 rounded-full border-8 flex items-center justify-center transition-all duration-500 ${temp > 80 ? 'border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)]' : 'border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.05)]'}`}>
                <div className={`text-center transition-transform duration-1000 ${pumpStatus ? 'rotate-180' : ''}`}>
                  <Zap className={`w-14 h-14 mx-auto mb-2 ${pumpStatus ? 'text-yellow-400 animate-pulse' : 'text-white/30'}`} />
                  <p className="text-3xl font-black text-white">{temp.toFixed(1)}°C</p>
                </div>
              </div>
              {/* Status Lamps */}
              <div className="absolute -bottom-12 left-0 right-0 flex justify-center gap-4">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${pumpStatus ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-white/10'}`} />
                  <span className="text-[8px] text-white/40">RUN</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${alarms.length > 0 ? 'bg-red-500 animate-ping' : 'bg-white/10'}`} />
                  <span className="text-[8px] text-white/40">ERR</span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button 
              onClick={() => setPumpStatus(!pumpStatus)}
              className={`p-6 border-2 flex flex-col items-center gap-2 transition-all ${
                pumpStatus ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-white/5 border-white/10 text-white/40 hover:border-white/30'
              }`}
            >
              <Power className="w-5 h-5" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Pump (Y0)</span>
            </button>
            <button 
              onClick={() => setValveStatus(!valveStatus)}
              className={`p-6 border-2 flex flex-col items-center gap-2 transition-all ${
                valveStatus ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-white/40 hover:border-white/30'
              }`}
            >
              <Droplets className="w-5 h-5" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Valve (Y1)</span>
            </button>
            <div className="p-6 bg-white/10 border-2 border-white/20 flex flex-col justify-center shadow-lg">
              <span className="text-[10px] text-white/60 uppercase mb-1 font-bold">Pressure (D100)</span>
              <span className="text-2xl font-black text-white">{pressure.toFixed(2)} Bar</span>
            </div>
            <div className="p-6 bg-white/10 border-2 border-white/20 flex flex-col justify-center shadow-lg">
              <span className="text-[10px] text-white/60 uppercase mb-1 font-bold">Motor (D102)</span>
              <span className="text-2xl font-black text-white">{pumpStatus ? '1450' : '0'} RPM</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 p-6">
            <h3 className="text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2 text-white/60">
              <Bell className="w-3 h-3" /> System Alarms
            </h3>
            <div className="space-y-2">
              {alarms.length > 0 ? alarms.map((alarm, i) => (
                <div key={i} className="p-3 bg-red-500/20 border border-red-500/40 text-red-400 text-[9px] font-bold animate-pulse">
                  {alarm}
                </div>
              )) : (
                <div className="p-3 bg-white/5 border border-white/10 text-white/20 text-[9px] text-center">
                  SYSTEM HEALTHY
                </div>
              )}
            </div>
          </div>

          <div className="bg-white/5 border-2 border-white/20 p-6 flex-1 shadow-xl">
            <h3 className="text-xs uppercase tracking-widest mb-4 text-white font-bold border-b border-white/10 pb-2">Delta PLC Registers</h3>
            <div className="space-y-4 text-[11px] font-bold">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/60">M1000</span>
                <span className="text-green-400">RUN MONITOR (ON)</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/60">M1002</span>
                <span className="text-blue-400">INITIAL PULSE</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/60">D1030</span>
                <span className="text-white">AD CONVERSION</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/60">D1120</span>
                <span className="text-white">COM2 SETTINGS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
