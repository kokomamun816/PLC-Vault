import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  BarChart3, 
  ArrowRight,
  RefreshCw,
  Search,
  Filter,
  Sparkles,
  Loader2
} from 'lucide-react';
import { AuditService } from '../../services/hardware/auditService';
import { HardwareService } from '../../services/hardwareService';
import { AIService } from '../../services/aiService';
import { cn } from '../../lib/utils';

export const AssetAudit: React.FC = () => {
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, missing: 0, completionRate: 0 });
  const [missingItems, setMissingItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingAI, setGeneratingAI] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'component' | 'sensor'>('all');

  const loadData = async () => {
    setLoading(true);
    const [s, m] = await Promise.all([
      AuditService.getAssetStats(),
      AuditService.getMissingAssets()
    ]);
    setStats(s);
    setMissingItems(m);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = missingItems.filter(i => filter === 'all' || i.type === filter);

  const handleGenerateAIImage = async (item: any) => {
    setGeneratingAI(prev => [...prev, item.id]);
    try {
      const prompt = item.imagePrompt || `Professional industrial product photography of ${item.name} (${item.modelNumber}), centered, high-detail engineering model, realistic textures, studio lighting, isolated on a clean solid white background, 8k resolution, macro lens, sharp focus, no watermarks, no text, no background clutter.`;
      
      console.log(`[AssetAudit] Generating AI image for ${item.name}...`);
      const base64Image = await AIService.generateImage(prompt);
      
      console.log(`[AssetAudit] Saving AI image for ${item.name}...`);
      if (item.type === 'component') {
        await HardwareService.saveAIComponentImage(item.id, base64Image);
      } else {
        await HardwareService.saveAISensorImage(item.id, base64Image);
      }
      
      // Refresh data to show it's no longer missing
      await loadData();
    } catch (error) {
      console.error('[AssetAudit] AI generation failed:', error);
    } finally {
      setGeneratingAI(prev => prev.filter(id => id !== item.id));
    }
  };

  const handleGenerateAll = async () => {
    if (filteredItems.length === 0) return;
    
    const confirm = window.confirm(`This will generate AI images for ${filteredItems.length} items. Continue?`);
    if (!confirm) return;

    for (const item of filteredItems) {
      await handleGenerateAIImage(item);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-[#141414]/20" />
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Auditing Visual Assets...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border-2 border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
          <div className="flex items-center justify-between mb-4">
            <BarChart3 className="text-[#141414]/20" size={20} />
            <span className="font-mono text-[24px] font-bold">{stats.completionRate}%</span>
          </div>
          <p className="vault-label mb-0">Library Completion</p>
          <div className="mt-4 h-2 bg-[#141414]/5 border border-[#141414]">
            <div 
              className="h-full bg-[#FF6321]" 
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>

        <div className="bg-white border-2 border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle2 className="text-green-500" size={20} />
            <span className="font-mono text-[24px] font-bold">{stats.approved}</span>
          </div>
          <p className="vault-label mb-0">Approved Visuals</p>
        </div>

        <div className="bg-white border-2 border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <Clock className="text-yellow-500" size={20} />
            <span className="font-mono text-[24px] font-bold">{stats.pending}</span>
          </div>
          <p className="vault-label mb-0">Pending Review</p>
        </div>

        <div className="bg-white border-2 border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="text-red-500" size={20} />
            <span className="font-mono text-[24px] font-bold">{stats.missing}</span>
          </div>
          <p className="vault-label mb-0">Missing or Rejected</p>
        </div>
      </div>

      {/* Missing Items List */}
      <div className="bg-white border-2 border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
        <div className="p-6 border-b-2 border-[#141414] flex items-center justify-between">
          <div>
            <h3 className="vault-subtitle text-xl mb-0">Asset Gap Analysis</h3>
            <p className="vault-label mb-0">Components requiring visualization</p>
          </div>
          <div className="flex items-center gap-4">
            {filteredItems.length > 0 && (
              <button 
                onClick={handleGenerateAll}
                className="flex items-center gap-2 px-4 py-2 bg-[#FF6321] text-white font-mono text-[10px] uppercase tracking-widest font-bold border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:bg-[#FF6321]/90 transition-all active:shadow-none active:translate-x-[4px] active:translate-y-[4px]"
              >
                <Sparkles size={12} /> Generate All Missing
              </button>
            )}
            <div className="flex gap-2">
            <button 
              onClick={() => setFilter('all')}
              className={cn(
                "px-3 py-1 font-mono text-[9px] uppercase font-bold border-2 border-[#141414]",
                filter === 'all' ? "bg-[#141414] text-white" : "bg-white"
              )}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('component')}
              className={cn(
                "px-3 py-1 font-mono text-[9px] uppercase font-bold border-2 border-[#141414]",
                filter === 'component' ? "bg-[#141414] text-white" : "bg-white"
              )}
            >
              Components
            </button>
            <button 
              onClick={() => setFilter('sensor')}
              className={cn(
                "px-3 py-1 font-mono text-[9px] uppercase font-bold border-2 border-[#141414]",
                filter === 'sensor' ? "bg-[#141414] text-white" : "bg-white"
              )}
            >
              Sensors
            </button>
          </div>
        </div>
      </div>

        <div className="divide-y-2 divide-[#141414]">
          {filteredItems.map(item => (
            <div key={item.id} className="p-4 flex items-center justify-between hover:bg-[#141414]/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  item.imageStatus === 'rejected' ? "bg-red-500" : "bg-[#141414]/20"
                )} />
                <div>
                  <h4 className="font-mono text-xs font-bold">{item.name}</h4>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-[#141414]/40">
                    {item.modelNumber} • {item.categoryId}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn(
                  "font-mono text-[8px] uppercase font-bold px-2 py-0.5 border",
                  item.imageStatus === 'rejected' ? "bg-red-100 border-red-500 text-red-700" : "bg-gray-100 border-gray-400 text-gray-600"
                )}>
                  {item.imageStatus}
                </span>
                <button 
                  onClick={() => handleGenerateAIImage(item)}
                  disabled={generatingAI.includes(item.id)}
                  className="flex items-center gap-2 px-3 py-1.5 border-2 border-[#FF6321] text-[#FF6321] font-mono text-[9px] uppercase font-bold hover:bg-[#FF6321] hover:text-white transition-all disabled:opacity-50"
                  title="Generate AI Image"
                >
                  {generatingAI.includes(item.id) ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Sparkles size={12} />
                  )}
                </button>
                <button className="p-2 hover:bg-[#141414] hover:text-white transition-all border-2 border-transparent hover:border-[#141414]">
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}

          {filteredItems.length === 0 && (
            <div className="p-12 text-center">
              <CheckCircle2 className="mx-auto text-green-500 mb-2" size={32} />
              <p className="font-mono text-xs text-[#141414]/40 uppercase tracking-widest">No missing assets found for this filter</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
