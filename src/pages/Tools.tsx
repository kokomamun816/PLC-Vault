import React, { useState, useEffect, useMemo } from 'react';
import { 
  Cpu, Settings, Clock, Search, Code, Layout, 
  Database, Zap, Grid, RefreshCw, BookOpen, Package,
  ChevronRight, ArrowLeft, History
} from 'lucide-react';
import { PLC_TOOLS } from '../constants';
import { ToolCard } from '../components/tools/ToolCard';
import { LadderSimulator } from '../components/tools/LadderSimulator';
import { IOConfigurator } from '../components/tools/IOConfigurator';
import { TimerCalculator } from '../components/tools/TimerCalculator';
import { FaultFinder } from '../components/tools/FaultFinder';
import { CodeGenerator } from '../components/tools/CodeGenerator';
import { SCADAViz } from '../components/tools/SCADAViz';
import { DeviceLibrary } from '../components/tools/DeviceLibrary';
import { WiringGenerator } from '../components/tools/WiringGenerator';
import { MemoryMap } from '../components/tools/MemoryMap';
import { UnitConverter } from '../components/tools/UnitConverter';
import { PracticeMode } from '../components/tools/PracticeMode';
import { ProjectBuilder } from '../components/tools/ProjectBuilder';

const iconMap: Record<string, any> = {
  Cpu, Settings, Clock, Search, Code, Layout, 
  Database, Zap, Grid, RefreshCw, BookOpen, Package
};

export const Tools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentTools, setRecentTools] = useState<string[]>([]);

  // Load recent tools from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recent_plc_tools');
    if (saved && saved !== "undefined") {
      try {
        setRecentTools(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse recent tools:", e);
        setRecentTools([]);
      }
    }
  }, []);

  const handleToolClick = (toolId: string) => {
    setActiveTool(toolId);
    
    // Update recent tools
    setRecentTools(prev => {
      const filtered = prev.filter(id => id !== toolId);
      const updated = [toolId, ...filtered].slice(0, 4);
      localStorage.setItem('recent_plc_tools', JSON.stringify(updated));
      return updated;
    });
  };

  const filteredTools = useMemo(() => {
    return PLC_TOOLS.filter(tool => 
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const recentToolsData = useMemo(() => {
    return recentTools
      .map(id => PLC_TOOLS.find(t => t.id === id))
      .filter(Boolean) as typeof PLC_TOOLS;
  }, [recentTools]);

  const renderTool = () => {
    switch (activeTool) {
      case 'ladder-sim': return <LadderSimulator />;
      case 'io-config': return <IOConfigurator />;
      case 'timer-calc': return <TimerCalculator />;
      case 'fault-finder': return <FaultFinder />;
      case 'code-gen': return <CodeGenerator />;
      case 'scada-viz': return <SCADAViz />;
      case 'device-lib': return <DeviceLibrary />;
      case 'wiring-gen': return <WiringGenerator />;
      case 'memory-map': return <MemoryMap />;
      case 'unit-conv': return <UnitConverter />;
      case 'practice': return <PracticeMode />;
      case 'project-builder': return <ProjectBuilder />;
      default: return null;
    }
  };

  if (activeTool) {
    const tool = PLC_TOOLS.find(t => t.id === activeTool);
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => setActiveTool(null)}
            className="p-2 hover:bg-[#141414]/5 transition-colors rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="font-serif italic text-3xl text-[#141414]">{tool?.name}</h1>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">PLC Engineering Suite</p>
          </div>
        </div>
        
        <div className="bg-white border border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] min-h-[600px]">
          {renderTool()}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-serif italic text-5xl text-[#080202] font-bold mb-2">PLC Tools</h1>
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-[#0c0a0a] font-semibold">Industrial Automation Engineering Suite</p>
        </div>
        
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/60 group-focus-within:text-[#141414] transition-colors" />
          <input 
            type="text"
            placeholder="Search tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-[#141414] font-mono text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#141414] transition-all placeholder:text-[#141414]/40"
          />
        </div>
      </div>

      {/* Recent Tools */}
      {recentToolsData.length > 0 && !searchQuery && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[#0c0a0a]">
            <History size={14} />
            <p className="font-mono text-xs uppercase tracking-widest font-bold">Recently Opened</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentToolsData.map((tool) => (
              <ToolCard
                key={`recent-${tool.id}`}
                {...tool}
                icon={iconMap[tool.icon]}
                onClick={() => handleToolClick(tool.id)}
                isRecent
              />
            ))}
          </div>
        </div>
      )}

      {/* Tools Grid */}
      <div className="space-y-6">
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#0c0a0a] font-bold">
          {searchQuery ? `Search Results (${filteredTools.length})` : 'All Engineering Tools'}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              {...tool}
              icon={iconMap[tool.icon]}
              onClick={() => handleToolClick(tool.id)}
            />
          ))}
        </div>

        {filteredTools.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-[#141414]/10">
            <Search size={48} className="mx-auto mb-4 text-[#141414]/10" />
            <p className="font-serif italic text-xl text-[#141414]/40">No tools match your search</p>
          </div>
        )}
      </div>
    </div>
  );
};
