import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Image as ImageIcon, 
  AlertCircle, 
  CheckCircle2,
  ExternalLink,
  MoreVertical,
  Trash2,
  Edit2,
  Check,
  X,
  RefreshCw,
  Info,
  Sparkles,
  Loader2
} from 'lucide-react';
import { HardwareComponent, Sensor, HardwareCategory } from '../../types';
import { HardwareService } from '../../services/hardwareService';
import { AIService } from '../../services/aiService';
import { ImageUploadField } from './ImageUploadField';
import { cn } from '../../lib/utils';

interface HardwareListProps {
  type: 'components' | 'sensors';
}

export const HardwareList: React.FC<HardwareListProps> = ({ type }) => {
  const [items, setItems] = useState<(HardwareComponent | Sensor)[]>([]);
  const [categories, setCategories] = useState<HardwareCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'approved' | 'pending' | 'missing' | 'rejected'>('all');
  const [loading, setLoading] = useState(true);
  const [generatingAI, setGeneratingAI] = useState<string[]>([]);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    const unsubCategories = HardwareService.categories.subscribe(setCategories);
    
    const unsubItems = type === 'components' 
      ? HardwareService.components.subscribe(setItems as any)
      : HardwareService.sensors.subscribe(setItems as any);

    setLoading(false);
    return () => {
      unsubCategories();
      unsubItems();
    };
  }, [type]);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.modelNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || item.imageStatus === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleUpload = async (id: string, file: File, onProgress: (p: number) => void) => {
    if (type === 'components') {
      await HardwareService.components.uploadImage(id, file, onProgress);
    } else {
      await HardwareService.sensors.uploadImage(id, file, onProgress);
    }
  };

  const handleDeleteImage = async (id: string) => {
    if (type === 'components') {
      await HardwareService.components.deleteImage(id);
    } else {
      await HardwareService.sensors.deleteImage(id);
    }
  };

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    if (type === 'components') {
      await HardwareService.components.update(id, { imageStatus: status });
    } else {
      await HardwareService.sensors.update(id, { imageStatus: status });
    }
  };

  const handleRegeneratePrompt = async (id: string) => {
    // This would call an AI service in a real app
    const item = items.find(i => i.id === id);
    if (!item) return;
    
    const newPrompt = `Professional industrial product photography of ${item.name} (${item.modelNumber}), centered, high-detail engineering model, realistic textures, studio lighting, isolated on a clean solid white background, 8k resolution, macro lens, sharp focus, no watermarks, no text, no background clutter.`;
    
    if (type === 'components') {
      await HardwareService.components.update(id, { imagePrompt: newPrompt });
    } else {
      await HardwareService.sensors.update(id, { imagePrompt: newPrompt });
    }
    setNotification({ type: 'success', message: 'Prompt regenerated successfully.' });
  };

  const handleGenerateAIImage = async (item: HardwareComponent | Sensor) => {
    setGeneratingAI(prev => [...prev, item.id]);
    try {
      const prompt = item.imagePrompt || `Professional industrial product photography of ${item.name} (${item.modelNumber}), centered, high-detail engineering model, realistic textures, studio lighting, isolated on a clean solid white background, 8k resolution, macro lens, sharp focus, no watermarks, no text, no background clutter.`;
      
      console.log(`[HardwareList] Generating AI image for ${item.name}...`);
      const base64Image = await AIService.generateImage(prompt);
      
      console.log(`[HardwareList] Saving AI image for ${item.name}...`);
      if (type === 'components') {
        await HardwareService.saveAIComponentImage(item.id, base64Image);
      } else {
        await HardwareService.saveAISensorImage(item.id, base64Image);
      }
      
      setNotification({ type: 'success', message: 'AI image generated and saved successfully.' });
    } catch (error) {
      console.error('[HardwareList] AI generation failed:', error);
      setNotification({ type: 'error', message: 'AI image generation failed. Please try again.' });
    } finally {
      setGeneratingAI(prev => prev.filter(id => id !== item.id));
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center">
        <div className="w-8 h-8 border-2 border-[#141414] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Loading Hardware...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* Notifications */}
      {notification && (
        <div className={cn(
          "fixed top-4 right-4 z-50 p-4 border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-3",
          notification.type === 'success' ? "bg-green-400" : "bg-red-400"
        )}>
          {notification.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {notification.message}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 border-2 border-[#141414]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/20" />
          <input 
            type="text" 
            placeholder={`Search ${type}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6321]/20"
          />
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border-2 border-[#141414] font-mono text-xs focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="px-4 py-2 border-2 border-[#141414] font-mono text-xs focus:outline-none"
          >
            <option value="all">All Image Status</option>
            <option value="missing">Missing</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)] flex flex-col">
            <div className="p-4 border-b-2 border-[#141414] flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="vault-value text-lg mb-0">{item.name}</h4>
                  <div className={cn(
                    "px-2 py-0.5 font-mono text-[8px] uppercase font-bold border",
                    item.imageStatus === 'approved' ? "bg-green-100 border-green-500 text-green-700" :
                    item.imageStatus === 'pending' ? "bg-yellow-100 border-yellow-500 text-yellow-700" :
                    item.imageStatus === 'rejected' ? "bg-red-100 border-red-500 text-red-700" :
                    "bg-gray-100 border-gray-500 text-gray-700"
                  )}>
                    {item.imageStatus}
                  </div>
                </div>
                <p className="vault-label mb-0">{item.modelNumber}</p>
              </div>
              <div className="flex gap-1">
                <button className="p-1.5 hover:bg-[#141414]/5 text-[#141414]/40 hover:text-[#141414] transition-all" title="Edit Metadata">
                  <Edit2 size={14} />
                </button>
                <button className="p-1.5 hover:bg-red-50 text-[#141414]/40 hover:text-red-600 transition-all" title="Delete Item">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 space-y-4">
              <ImageUploadField 
                currentImageUrl={item.imageUrl}
                onUpload={(file, onProgress) => handleUpload(item.id, file, onProgress)}
                onDelete={() => handleDeleteImage(item.id)}
              />

              {/* Image Actions */}
              {item.imageUrl && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleUpdateStatus(item.id, 'approved')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1 py-1.5 border-2 font-mono text-[9px] uppercase font-bold transition-all",
                      item.imageStatus === 'approved' ? "bg-green-500 text-white border-[#141414]" : "bg-white text-green-600 border-green-600 hover:bg-green-50"
                    )}
                  >
                    <Check size={12} /> Approve
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(item.id, 'rejected')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1 py-1.5 border-2 font-mono text-[9px] uppercase font-bold transition-all",
                      item.imageStatus === 'rejected' ? "bg-red-500 text-white border-[#141414]" : "bg-white text-red-600 border-red-600 hover:bg-red-50"
                    )}
                  >
                    <X size={12} /> Reject
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(item.id, 'pending')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1 py-1.5 border-2 font-mono text-[9px] uppercase font-bold transition-all",
                      item.imageStatus === 'pending' ? "bg-yellow-500 text-white border-[#141414]" : "bg-white text-yellow-600 border-yellow-600 hover:bg-yellow-50"
                    )}
                  >
                    <RefreshCw size={12} /> Pending
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-[#141414]/5">
                    <p className="vault-label mb-1">Source</p>
                    <span className="vault-value text-[10px]">{item.imageSource || 'N/A'}</span>
                  </div>
                  <div className="p-2 bg-[#141414]/5">
                    <p className="vault-label mb-1">Type</p>
                    <span className="vault-value text-[10px] truncate block">{item.type}</span>
                  </div>
                </div>

                {item.storagePath && (
                  <div className="p-2 bg-[#141414]/5 overflow-hidden">
                    <p className="font-mono text-[8px] uppercase tracking-widest text-[#141414]/40 mb-1 flex items-center gap-1">
                      <Info size={10} /> Storage Path
                    </p>
                    <span className="font-mono text-[8px] text-[#141414]/60 break-all">{item.storagePath}</span>
                  </div>
                )}

                <button 
                  onClick={() => handleGenerateAIImage(item)}
                  disabled={generatingAI.includes(item.id)}
                  className="w-full flex items-center justify-center gap-2 py-2 border-2 border-[#FF6321] bg-[#FF6321]/5 text-[#FF6321] font-mono text-[9px] uppercase font-bold hover:bg-[#FF6321] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generatingAI.includes(item.id) ? (
                    <>
                      <Loader2 size={12} className="animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={12} /> Generate AI Image
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-3 bg-[#141414] flex justify-between items-center">
              <span className="font-mono text-[8px] text-white/40 uppercase tracking-widest">
                ID: {item.id.slice(0, 8)}
              </span>
              <button className="text-white/60 hover:text-[#FF6321] transition-all">
                <ExternalLink size={12} />
              </button>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="col-span-full py-24 text-center border-2 border-dashed border-[#141414]/10">
            <AlertCircle size={32} className="mx-auto text-[#141414]/10 mb-4" />
            <p className="font-mono text-xs text-[#141414]/40 uppercase tracking-widest">No items found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};
