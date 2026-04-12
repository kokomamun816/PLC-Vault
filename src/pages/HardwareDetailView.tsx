import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Cpu, 
  Zap, 
  Info, 
  BookOpen, 
  Layers, 
  Tag, 
  ChevronRight,
  AlertCircle,
  Wrench,
  ExternalLink,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';
import { HardwareService } from '../services/hardwareService';
import { 
  HardwareComponent, 
  Sensor, 
  HardwareCategory, 
  HardwareBrand,
  ProjectTemplate 
} from '../types';
import { cn } from '../lib/utils';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const HardwareDetailView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  
  const [item, setItem] = useState<HardwareComponent | Sensor | null>(null);
  const [category, setCategory] = useState<HardwareCategory | null>(null);
  const [brand, setBrand] = useState<HardwareBrand | null>(null);
  const [relatedProjects, setRelatedProjects] = useState<ProjectTemplate[]>([]);
  const [relatedItems, setRelatedItems] = useState<(HardwareComponent | Sensor)[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Try to find as component first
        let foundItem: HardwareComponent | Sensor | null = await HardwareService.getComponentBySlug(slug);
        
        // If not found, try as sensor
        if (!foundItem) {
          foundItem = await HardwareService.getSensorBySlug(slug);
        }

        if (foundItem) {
          setItem(foundItem);
          
          // Fetch category and brand
          const [cat, br] = await Promise.all([
            HardwareService.categories.getById(foundItem.categoryId),
            HardwareService.brands.getById(foundItem.brandId)
          ]);
          setCategory(cat);
          setBrand(br);

          // Fetch related projects (projects that use this component)
          // Note: In a real app, we might have a dedicated query for this.
          // For now, we'll fetch all projects and filter client-side or use a simple logic.
          const allProjects = await HardwareService.projects.getAll();
          const related = allProjects.filter(p => 
            p.requiredComponents.some(rc => rc.componentId === foundItem?.id) ||
            p.optionalComponents.some(oc => oc.componentId === foundItem?.id)
          );
          setRelatedProjects(related);

          // Fetch related items in same category
          const sameCategoryComponents = await HardwareService.components.filter({ categoryId: foundItem.categoryId });
          const sameCategorySensors = await HardwareService.sensors.filter({ sensorType: (foundItem as Sensor).sensorType }); // If sensor, filter by sensorType too?
          
          const combined = [...sameCategoryComponents, ...sameCategorySensors]
            .filter(i => i.id !== foundItem?.id)
            .slice(0, 4);
          setRelatedItems(combined);
        } else {
          setItem(null);
        }
      } catch (error) {
        console.error("Error fetching hardware detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-[#141414] border-t-[#FF6321] rounded-full animate-spin" />
        <p className="font-mono text-xs uppercase tracking-widest text-[#141414]/40">Accessing Vault Data...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6">
        <AlertCircle size={48} className="text-[#141414]/20" />
        <div className="text-center">
          <h2 className="font-serif italic text-3xl text-[#141414] mb-2">Hardware Not Found</h2>
          <p className="font-mono text-sm text-[#141414]/60">The requested component could not be located in the library.</p>
        </div>
        <Link 
          to="/hardware" 
          className="flex items-center gap-2 bg-[#141414] text-white px-6 py-3 font-mono text-xs uppercase tracking-widest hover:bg-[#FF6321] transition-colors shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]"
        >
          <ArrowLeft size={14} />
          Back to Library
        </Link>
      </div>
    );
  }

  const isSensor = 'sensorType' in item;

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-in fade-in duration-500">
      {/* Navigation & Status */}
      <div className="flex items-center justify-between">
        <Link 
          to="/hardware" 
          className="flex items-center gap-2 text-[#141414]/60 hover:text-[#141414] transition-colors font-mono text-xs uppercase tracking-widest"
        >
          <ArrowLeft size={14} />
          Back to Vault
        </Link>
        {!isOnline && (
          <span className="px-3 py-1 bg-[#FF6321] text-white font-mono text-[10px] uppercase tracking-widest font-bold shadow-[4px_4px_0px_0px_rgba(20,20,20,0.1)]">
            Offline Cache
          </span>
        )}
      </div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest font-bold">
                {item.ioType}
              </span>
              <span className={cn(
                "px-3 py-1 border-2 border-[#141414] font-mono text-[10px] uppercase tracking-widest font-bold",
                item.difficultyLevel === 'Beginner' ? "bg-green-100 text-green-800" :
                item.difficultyLevel === 'Intermediate' ? "bg-blue-100 text-blue-800" :
                "bg-purple-100 text-purple-800"
              )}>
                {item.difficultyLevel} Level
              </span>
            </div>
            <h1 className="font-serif italic text-6xl text-[#080202] font-bold tracking-tight mb-4 leading-none">
              {item.name}
            </h1>
            <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-widest text-[#141414]/40">
              <span className="font-bold text-[#141414]">{brand?.name || 'Generic'}</span>
              <span>•</span>
              <span>{category?.name || 'Uncategorized'}</span>
              <span>•</span>
              <span>{item.modelNumber}</span>
            </div>
          </div>

          <p className="text-xl text-[#0c0a0a] font-serif italic leading-relaxed border-l-4 border-[#FF6321] pl-6 py-2">
            {item.description}
          </p>

          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag, idx) => (
              <span key={idx} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#141414]/10 font-mono text-[10px] uppercase tracking-wider text-[#141414]/60">
                <Tag size={10} />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Visual Assets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="aspect-square bg-white border-2 border-[#141414] flex flex-col items-center justify-center p-8 shadow-[12px_12px_0px_0px_rgba(20,20,20,0.05)] group overflow-hidden">
            {item.imageUrl && item.imageStatus === 'approved' ? (
              <img 
                src={item.imageUrl} 
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full border border-dashed border-[#141414]/20 flex items-center justify-center relative overflow-hidden">
                <Cpu size={64} className="text-[#141414]/10 group-hover:text-[#FF6321]/20 transition-colors duration-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#141414]/20 rotate-45">Visual Pending</span>
                </div>
              </div>
            )}
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Hardware Visual</p>
          </div>

          <div className="aspect-square bg-[#141414] border-2 border-[#141414] flex flex-col items-center justify-center p-8 shadow-[12px_12px_0px_0px_rgba(20,20,20,0.1)] group">
            <div className="w-full h-full border border-dashed border-white/10 flex items-center justify-center relative overflow-hidden">
              <Activity size={64} className="text-white/5 group-hover:text-[#FF6321]/20 transition-colors duration-500" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/10 -rotate-45">Electrical Symbol</span>
              </div>
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-white/40">Schematic Symbol</p>
          </div>
        </div>
      </div>

      {/* Technical Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Working Principle */}
        <section className="bg-white border-2 border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold mb-6">
            <BookOpen size={14} className="text-[#FF6321]" /> Working Principle
          </h3>
          <p className="text-lg text-[#141414] font-serif leading-relaxed">
            {item.workingPrinciple}
          </p>
        </section>

        {/* Use Cases */}
        <section className="bg-white border-2 border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold mb-6">
            <Layers size={14} className="text-[#FF6321]" /> Common Use Cases
          </h3>
          <ul className="space-y-4">
            {item.useCases.map((useCase, idx) => (
              <li key={idx} className="flex items-start gap-3 group">
                <div className="mt-1.5 w-1.5 h-1.5 bg-[#FF6321] rounded-full group-hover:scale-150 transition-transform" />
                <p className="text-sm font-mono text-[#141414]/80 leading-relaxed">{useCase}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* PLC Connection */}
        <section className="bg-[#141414] text-[#E4E3E0] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.2)]">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/40 font-bold mb-6">
            <Zap size={14} className="text-[#FF6321]" /> PLC Connection Idea
          </h3>
          <div className="bg-white/5 border border-white/10 p-6 rounded-sm">
            <p className="font-mono text-sm leading-relaxed text-[#E4E3E0]/90">
              {item.plcConnectionIdea}
            </p>
          </div>
          {isSensor && (
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 border border-white/10">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-1">Output Logic</p>
                <p className="font-mono text-xs font-bold text-[#FF6321]">{(item as Sensor).outputLogic}</p>
              </div>
              <div className="p-4 bg-white/5 border border-white/10">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-1">Sensor Type</p>
                <p className="font-mono text-xs font-bold text-[#FF6321]">{(item as Sensor).sensorType}</p>
              </div>
            </div>
          )}
        </section>

        {/* Wiring Notes */}
        <section className="bg-white border-2 border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold mb-6">
            <Wrench size={14} className="text-[#FF6321]" /> Wiring & Installation Notes
          </h3>
          <div className="space-y-4">
            <p className="text-sm font-mono text-[#141414]/80 leading-relaxed italic">
              {item.wiringNotes}
            </p>
            <div className="p-4 bg-yellow-50 border border-yellow-200 flex items-start gap-3">
              <AlertCircle size={16} className="text-yellow-600 mt-0.5" />
              <p className="text-[10px] font-mono text-yellow-800 uppercase tracking-wider leading-relaxed">
                Always verify the manufacturer's datasheet for specific pinouts and voltage ratings before physical installation.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b-2 border-[#141414] pb-4">
            <h2 className="font-serif italic text-3xl text-[#080202] font-bold tracking-tight">Practical Applications</h2>
            <Link to="/project-explorer" className="font-mono text-[10px] uppercase tracking-widest text-[#FF6321] hover:underline">View All Projects</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProjects.map((project) => (
              <Link 
                key={project.id}
                to={`/project-explorer`} // We don't have project detail pages yet, so just link to explorer
                className="group bg-white border-2 border-[#141414] p-6 hover:-translate-y-1 transition-all shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold">Project Blueprint</span>
                  <ChevronRight size={14} className="text-[#141414]/20 group-hover:text-[#FF6321] group-hover:translate-x-1 transition-all" />
                </div>
                <h4 className="font-serif italic text-xl font-bold text-[#141414] group-hover:text-[#FF6321] transition-colors mb-2">{project.projectName}</h4>
                <p className="text-xs font-mono text-[#141414]/60 line-clamp-2">{project.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related Hardware */}
      {relatedItems.length > 0 && (
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b-2 border-[#141414] pb-4">
            <h2 className="font-serif italic text-3xl text-[#080202] font-bold tracking-tight">Similar Hardware</h2>
            <Link to="/hardware" className="font-mono text-[10px] uppercase tracking-widest text-[#FF6321] hover:underline">Explore Full Vault</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedItems.map((relatedItem) => (
              <Link 
                key={relatedItem.id}
                to={`/hardware/${relatedItem.slug}`}
                className="group bg-white border-2 border-[#141414] p-6 hover:-translate-y-1 transition-all shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]"
              >
                <div className="w-10 h-10 bg-[#141414] text-white flex items-center justify-center mb-4 group-hover:bg-[#FF6321] transition-colors">
                  <Cpu size={20} />
                </div>
                <h4 className="font-serif italic text-lg font-bold text-[#141414] group-hover:text-[#FF6321] transition-colors mb-1">{relatedItem.name}</h4>
                <p className="text-[10px] font-mono text-[#141414]/40 uppercase tracking-widest">{relatedItem.ioType}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
