import React, { useState, useEffect, useMemo } from 'react';
import { 
  FolderKanban, 
  Search, 
  Cpu, 
  Zap, 
  ArrowRight, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  ArrowLeft,
  Layers
} from 'lucide-react';
import { HardwareService } from '../services/hardwareService';
import { 
  ProjectTemplate, 
  HardwareComponent, 
  Sensor, 
  HardwareCategory, 
  HardwareBrand 
} from '../types';
import { cn } from '../lib/utils';
import { HardwareDetail } from '../components/hardware/HardwareDetail';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const ProjectExplorer: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [projects, setProjects] = useState<ProjectTemplate[]>([]);
  const [components, setComponents] = useState<HardwareComponent[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [categories, setCategories] = useState<HardwareCategory[]>([]);
  const [brands, setBrands] = useState<HardwareBrand[]>([]);
  
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHardware, setSelectedHardware] = useState<HardwareComponent | Sensor | null>(null);

  useEffect(() => {
    const unsubProjects = HardwareService.subscribeToProjectTemplates(setProjects);
    const unsubComponents = HardwareService.subscribeToComponents(setComponents);
    const unsubSensors = HardwareService.subscribeToSensors(setSensors);
    const unsubCategories = HardwareService.subscribeToCategories(setCategories);
    const unsubBrands = HardwareService.subscribeToBrands(setBrands);

    return () => {
      unsubProjects();
      unsubComponents();
      unsubSensors();
      unsubCategories();
      unsubBrands();
    };
  }, []);

  const activeProject = useMemo(() => 
    projects.find(p => p.id === activeProjectId), 
    [projects, activeProjectId]
  );

  const filteredProjects = useMemo(() => {
    return projects.filter(p => 
      p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  const allHardware = useMemo(() => [...components, ...sensors], [components, sensors]);

  const getHardwareInfo = (id: string) => {
    return allHardware.find(h => h.id === id);
  };

  if (activeProject) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        {/* Detail Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-[#141414] pb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveProjectId(null)}
              className="p-2 hover:bg-[#141414]/5 transition-colors rounded-full"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="font-serif italic text-4xl text-[#080202] font-bold tracking-tight">{activeProject.projectName}</h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#141414]/40 mt-1">Automation Project Blueprint</p>
            </div>
          </div>
          <div className={cn(
            "px-4 py-2 border-2 border-[#141414] font-mono text-xs uppercase tracking-widest font-bold",
            activeProject.difficultyLevel === 'Beginner' ? "bg-green-100 text-green-800" :
            activeProject.difficultyLevel === 'Intermediate' ? "bg-blue-100 text-blue-800" :
            "bg-purple-100 text-purple-800"
          )}>
            {activeProject.difficultyLevel} Level
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Overview & Logic */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white border-2 border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
              <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold mb-6">
                <Info size={14} /> Project Objective
              </h3>
              <p className="text-xl text-[#0c0a0a] font-serif italic leading-relaxed">
                {activeProject.description}
              </p>
            </section>

            <section className="bg-[#141414] text-[#E4E3E0] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.2)]">
              <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/40 font-bold mb-6">
                <Zap size={14} /> Control Logic Summary
              </h3>
              <div className="bg-white/5 border border-white/10 p-6">
                <p className="font-mono text-sm leading-relaxed text-[#E4E3E0]">
                  {activeProject.logicSummary}
                </p>
              </div>
            </section>

            {/* I/O Mapping Tables */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Inputs */}
              <section className="space-y-4">
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold">
                  <ArrowRight size={14} className="text-green-600" /> PLC Inputs (X)
                </h3>
                <div className="bg-white border-2 border-[#141414] overflow-hidden">
                  {activeProject.plcInputs.map((input, idx) => {
                    const hardware = getHardwareInfo(input.componentId);
                    return (
                      <div key={idx} className="flex items-center justify-between p-4 border-b border-[#141414]/5 last:border-0 hover:bg-[#141414]/5 transition-colors group">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold bg-[#141414] text-white px-2 py-0.5">{input.address}</span>
                          <div>
                            <p className="text-xs font-bold text-[#141414]">{input.function}</p>
                            <button 
                              onClick={() => hardware && setSelectedHardware(hardware)}
                              className="text-[10px] font-mono text-[#141414]/40 hover:text-[#FF6321] transition-colors"
                            >
                              {hardware?.name || 'Unknown Hardware'}
                            </button>
                          </div>
                        </div>
                        <ChevronRight size={14} className="text-[#141414]/20 group-hover:text-[#141414] transition-colors" />
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Outputs */}
              <section className="space-y-4">
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold">
                  <ArrowRight size={14} className="text-[#FF6321]" /> PLC Outputs (Y)
                </h3>
                <div className="bg-white border-2 border-[#141414] overflow-hidden">
                  {activeProject.plcOutputs.map((output, idx) => {
                    const hardware = getHardwareInfo(output.componentId);
                    return (
                      <div key={idx} className="flex items-center justify-between p-4 border-b border-[#141414]/5 last:border-0 hover:bg-[#141414]/5 transition-colors group">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold bg-[#FF6321] text-white px-2 py-0.5">{output.address}</span>
                          <div>
                            <p className="text-xs font-bold text-[#141414]">{output.function}</p>
                            <button 
                              onClick={() => hardware && setSelectedHardware(hardware)}
                              className="text-[10px] font-mono text-[#141414]/40 hover:text-[#FF6321] transition-colors"
                            >
                              {hardware?.name || 'Unknown Hardware'}
                            </button>
                          </div>
                        </div>
                        <ChevronRight size={14} className="text-[#141414]/20 group-hover:text-[#141414] transition-colors" />
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>

          {/* Right Column: Required Hardware List */}
          <div className="space-y-8">
            <section className="bg-white border-2 border-[#141414] p-6">
              <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold mb-6">
                <Layers size={14} /> Bill of Materials
              </h3>
              
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold mb-3">Required Items</p>
                  <div className="space-y-3">
                    {activeProject.requiredComponents.map((item, idx) => {
                      const hardware = getHardwareInfo(item.componentId);
                      return (
                        <button 
                          key={idx}
                          onClick={() => hardware && setSelectedHardware(hardware)}
                          className="w-full flex items-center gap-3 p-3 bg-[#141414]/5 border border-transparent hover:border-[#141414] transition-all text-left group"
                        >
                          <div className="w-8 h-8 bg-[#141414] text-white flex items-center justify-center font-mono text-xs">
                            {item.qty}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#141414] truncate">{item.label}</p>
                            <p className="text-[10px] font-mono text-[#141414]/40 truncate">{hardware?.name}</p>
                          </div>
                          <CheckCircle2 size={14} className="text-green-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeProject.optionalComponents.length > 0 && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold mb-3">Optional / Add-ons</p>
                    <div className="space-y-3">
                      {activeProject.optionalComponents.map((item, idx) => {
                        const hardware = getHardwareInfo(item.componentId);
                        return (
                          <button 
                            key={idx}
                            onClick={() => hardware && setSelectedHardware(hardware)}
                            className="w-full flex items-center gap-3 p-3 bg-white border border-[#141414]/10 hover:border-[#141414] transition-all text-left group"
                          >
                            <div className="w-8 h-8 bg-[#141414]/10 text-[#141414] flex items-center justify-center font-mono text-xs">
                              {item.qty}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-[#141414] truncate">{item.label}</p>
                              <p className="text-[10px] font-mono text-[#141414]/40 truncate">{hardware?.name}</p>
                            </div>
                            <AlertCircle size={14} className="text-[#141414]/20 group-hover:text-[#141414] transition-opacity" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="bg-[#FF6321] p-6 text-white shadow-[8px_8px_0px_0px_rgba(255,99,33,0.2)]">
              <h4 className="font-serif italic text-xl font-bold mb-2">Ready to Build?</h4>
              <p className="font-mono text-[10px] leading-relaxed opacity-90 mb-4">
                Use these components in the Wiring Generator to see the full electrical schematic for this project.
              </p>
              <button className="w-full py-2 bg-white text-[#FF6321] font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-white/90 transition-colors">
                Open Wiring Generator
              </button>
            </div>
          </div>
        </div>

        {/* Hardware Detail Modal */}
        <HardwareDetail
          item={selectedHardware}
          category={categories.find(c => c.id === selectedHardware?.categoryId)}
          brand={brands.find(b => b.id === selectedHardware?.brandId)}
          onClose={() => setSelectedHardware(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* List Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-serif italic text-5xl text-[#080202] font-bold mb-2 tracking-tight">Project Explorer</h1>
          <div className="flex items-center gap-3">
            <p className="font-mono text-sm uppercase tracking-[0.2em] text-[#0c0a0a] font-semibold">Standard Automation Blueprints</p>
            {!isOnline && (
              <span className="px-2 py-0.5 bg-[#FF6321] text-white font-mono text-[8px] uppercase tracking-widest font-bold">Offline Mode</span>
            )}
          </div>
        </div>
        
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/60 group-focus-within:text-[#141414] transition-colors" />
          <input 
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-[#141414] font-mono text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#141414] transition-all placeholder:text-[#141414]/40"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map((project) => (
          <button
            key={project.id}
            onClick={() => setActiveProjectId(project.id)}
            className="group relative bg-white border-2 border-[#141414] text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[12px_12px_0px_0px_rgba(20,20,20,0.08)] hover:bg-[#F9F9F8] p-8 flex flex-col h-full"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="bg-[#141414] text-[#E4E3E0] p-4 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)] group-hover:bg-[#FF6321] transition-all duration-300">
                <FolderKanban className="w-8 h-8" />
              </div>
              <span className={cn(
                "font-mono text-[10px] uppercase tracking-widest px-2 py-1 border border-[#141414]/10",
                project.difficultyLevel === 'Beginner' ? "text-green-600" :
                project.difficultyLevel === 'Intermediate' ? "text-blue-600" :
                "text-purple-600"
              )}>
                {project.difficultyLevel}
              </span>
            </div>
            
            <h3 className="font-serif italic text-2xl font-semibold text-[#080202] mb-3 tracking-tight group-hover:text-[#FF6321] transition-colors">
              {project.projectName}
            </h3>
            <p className="text-sm text-[#0c0a0a] font-mono leading-relaxed line-clamp-3 mb-6">
              {project.description}
            </p>

            <div className="mt-auto pt-6 border-t border-[#141414]/5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#141414]/40 font-mono text-[10px] uppercase tracking-widest">
                <Layers size={12} />
                {project.requiredComponents.length} Components
              </div>
              <ChevronRight className="w-5 h-5 text-[#141414]/20 group-hover:text-[#141414] group-hover:translate-x-1 transition-all" />
            </div>
          </button>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="py-32 text-center border-2 border-dashed border-[#141414]/10">
          <FolderKanban size={48} className="mx-auto mb-4 text-[#141414]/10" />
          <p className="font-serif italic text-2xl text-[#141414]/40">No projects match your search</p>
        </div>
      )}
    </div>
  );
};
