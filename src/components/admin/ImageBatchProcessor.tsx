import React, { useState, useEffect, useMemo } from 'react';
import { 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Image as ImageIcon,
  Search,
  Filter,
  X,
  FileCheck,
  History,
  Play,
  Sparkles
} from 'lucide-react';
import { HardwareService } from '../../services/hardwareService';
import { AIService } from '../../services/aiService';
import { HardwareComponent, Sensor } from '../../types';
import { cn } from '../../lib/utils';

export const ImageBatchProcessor: React.FC = () => {
  const [items, setItems] = useState<(HardwareComponent | Sensor)[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [currentFileProgress, setCurrentFileProgress] = useState(0);
  const [results, setResults] = useState<{ id: string; success: boolean; error?: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'missing' | 'has_image'>('all');
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [generatingAI, setGeneratingAI] = useState<string[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const [comps, sens] = await Promise.all([
        HardwareService.components.getAll(),
        HardwareService.sensors.getAll()
      ]);
      setItems([...comps, ...sens]);
    };
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           item.modelNumber.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterStatus === 'all' || 
                           (filterStatus === 'missing' && !item.imageUrl) ||
                           (filterStatus === 'has_image' && item.imageUrl);
      return matchesSearch && matchesFilter;
    });
  }, [items, searchQuery, filterStatus]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setPendingFiles(Array.from(files));
    }
  };

  const getMatchedFile = (item: HardwareComponent | Sensor) => {
    return pendingFiles.find(f => 
      f.name.toLowerCase().includes(item.slug.toLowerCase()) || 
      f.name.toLowerCase().includes(item.modelNumber.toLowerCase().replace(/\//g, '-'))
    );
  };

  const handleBatchUpload = async () => {
    if (selectedIds.length === 0 || pendingFiles.length === 0) {
      console.warn('[ImageBatchProcessor] No items selected or no files staged.');
      return;
    }

    console.log(`[ImageBatchProcessor] Starting batch upload for ${selectedIds.length} items...`);
    setIsProcessing(true);
    setProgress({ current: 0, total: selectedIds.length });
    setCurrentFileProgress(0);
    setResults([]);

    for (let i = 0; i < selectedIds.length; i++) {
      const id = selectedIds[i];
      const item = items.find(it => it.id === id);
      
      if (!item) {
        console.warn(`[ImageBatchProcessor] Item with ID ${id} not found in local state.`);
        continue;
      }

      console.log(`[ImageBatchProcessor] Processing item ${i + 1}/${selectedIds.length}: ${item.name} (${id})`);
      const file = getMatchedFile(item) || pendingFiles[0];
      
      if (!file) {
        console.error(`[ImageBatchProcessor] No file found for item ${item.name}`);
        setResults(prev => [...prev, { id, success: false, error: 'No matching file found' }]);
        setProgress(prev => ({ ...prev, current: i + 1 }));
        continue;
      }

      console.log(`[ImageBatchProcessor] Using file: ${file.name} for ${item.name}`);
      setCurrentFileProgress(0);

      try {
        if ((item as any).sensorType) {
          await HardwareService.sensors.uploadImage(id, file, (p) => {
            setCurrentFileProgress(Math.round(p));
          });
        } else {
          await HardwareService.components.uploadImage(id, file, (p) => {
            setCurrentFileProgress(Math.round(p));
          });
        }
        console.log(`[ImageBatchProcessor] Successfully uploaded image for ${item.name}`);
        setResults(prev => [...prev, { id, success: true }]);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`[ImageBatchProcessor] Failed to upload image for ${item.name}:`, errorMessage);
        setResults(prev => [...prev, { id, success: false, error: errorMessage }]);
      }
      
      setProgress(prev => ({ ...prev, current: i + 1 }));
      setCurrentFileProgress(0);
    }

    console.log('[ImageBatchProcessor] Batch processing complete.');
    setIsProcessing(false);
    setCurrentFileProgress(0);
    // Don't clear pendingFiles automatically so user can see what happened
  };

  const retryItem = async (id: string) => {
    const item = items.find(it => it.id === id);
    if (!item || isProcessing) return;

    const file = getMatchedFile(item) || pendingFiles[0];
    if (!file) return;

    console.log(`[ImageBatchProcessor] Retrying upload for ${item.name}...`);
    setIsProcessing(true);
    setCurrentFileProgress(0);
    
    // Remove previous result for this item
    setResults(prev => prev.filter(r => r.id !== id));

    try {
      if ((item as any).sensorType) {
        await HardwareService.sensors.uploadImage(id, file, (p) => setCurrentFileProgress(Math.round(p)));
      } else {
        await HardwareService.components.uploadImage(id, file, (p) => setCurrentFileProgress(Math.round(p)));
      }
      setResults(prev => [...prev, { id, success: true }]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      setResults(prev => [...prev, { id, success: false, error: errorMessage }]);
    }

    setIsProcessing(false);
    setCurrentFileProgress(0);
  };

  const handleGenerateAIImage = async (item: HardwareComponent | Sensor) => {
    setGeneratingAI(prev => [...prev, item.id]);
    try {
      const prompt = item.imagePrompt || `Professional industrial product photography of ${item.name} (${item.modelNumber}), centered, high-detail engineering model, realistic textures, studio lighting, isolated on a clean solid white background, 8k resolution, macro lens, sharp focus, no watermarks, no text, no background clutter.`;
      
      console.log(`[ImageBatchProcessor] Generating AI image for ${item.name}...`);
      const base64Image = await AIService.generateImage(prompt);
      
      console.log(`[ImageBatchProcessor] Saving AI image for ${item.name}...`);
      if ((item as any).sensorType) {
        await HardwareService.saveAISensorImage(item.id, base64Image);
      } else {
        await HardwareService.saveAIComponentImage(item.id, base64Image);
      }
      
      // Update local state
      const [comps, sens] = await Promise.all([
        HardwareService.components.getAll(),
        HardwareService.sensors.getAll()
      ]);
      setItems([...comps, ...sens]);
    } catch (error) {
      console.error('[ImageBatchProcessor] AI generation failed:', error);
    } finally {
      setGeneratingAI(prev => prev.filter(id => id !== item.id));
    }
  };

  return (
    <div className="space-y-6 bg-white border-2 border-[#141414] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#141414] pb-6">
        <div>
          <h3 className="module-title text-2xl mb-1">Batch Asset Processor</h3>
          <p className="vault-label mb-0">Automated Image Matching & Deployment</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#141414]/5 px-3 py-2 border border-[#141414]/10">
            <FileCheck size={14} className="text-[#FF6321]" />
            <span className="vault-value text-xs">{pendingFiles.length} Files Staged</span>
          </div>
          <label className={cn(
            "flex items-center gap-2 px-4 py-2 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest font-bold border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)] cursor-pointer transition-all active:shadow-none active:translate-x-[2px] active:translate-y-[2px]",
            isProcessing && "opacity-50 pointer-events-none"
          )}>
            <Upload size={14} />
            Stage Files
            <input type="file" multiple className="hidden" onChange={handleFileSelection} disabled={isProcessing} />
          </label>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#141414]/40" size={14} />
          <input 
            type="text"
            placeholder="Search by name or model..."
            className="w-full pl-10 pr-4 py-2 bg-[#141414]/5 border-2 border-[#141414] font-mono text-[10px] focus:outline-none focus:bg-white transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[#141414]/40" />
          <select 
            className="flex-1 bg-[#141414]/5 border-2 border-[#141414] font-mono text-[10px] px-3 py-2 focus:outline-none"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
          >
            <option value="all">All Items</option>
            <option value="missing">Missing Images</option>
            <option value="has_image">Has Images</option>
          </select>
        </div>

        <button 
          onClick={handleBatchUpload}
          disabled={isProcessing || selectedIds.length === 0 || pendingFiles.length === 0}
          className={cn(
            "flex items-center justify-center gap-2 px-6 py-2 bg-[#FF6321] text-white font-mono text-[10px] uppercase tracking-widest font-bold border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] transition-all active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
            (isProcessing || selectedIds.length === 0 || pendingFiles.length === 0) && "opacity-50 grayscale pointer-events-none"
          )}
        >
          {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
          Execute Batch ({selectedIds.length})
        </button>
      </div>

      {/* Progress */}
      {isProcessing && (
        <div className="p-4 bg-white border-2 border-[#141414] space-y-4 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.1)]">
          <div className="space-y-2">
            <div className="flex justify-between vault-label mb-0">
              <span className="flex items-center gap-2">
                <Loader2 size={12} className="animate-spin text-[#FF6321]" />
                Batch Progress
              </span>
              <span className="font-mono">{progress.current} / {progress.total}</span>
            </div>
            <div className="h-1.5 bg-[#141414]/5 border border-[#141414]/10 overflow-hidden">
              <div 
                className="h-full bg-[#141414] transition-all duration-300"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
          </div>

          {currentFileProgress > 0 && progress.current < progress.total && (
            <div className="space-y-2 pt-2 border-t border-[#141414]/5">
              <div className="flex justify-between vault-label mb-0">
                <span className="text-[9px]">Uploading Current File...</span>
                <span className="font-mono text-[9px]">{currentFileProgress}%</span>
              </div>
              <div className="h-1 bg-[#141414]/5 overflow-hidden">
                <div 
                  className="h-full bg-[#FF6321] transition-all duration-300"
                  style={{ width: `${currentFileProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="border-2 border-[#141414] overflow-hidden">
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr>
                <th className="p-4 text-left w-12 bg-[#e8d4d4]">
                  <input 
                    type="checkbox" 
                    className="rounded border-[#141414] text-[#FF6321] focus:ring-[#FF6321]"
                    onChange={(e) => setSelectedIds(e.target.checked ? filteredItems.map(i => i.id) : [])}
                    checked={selectedIds.length > 0 && selectedIds.length === filteredItems.length}
                  />
                </th>
                <th className="p-4 text-left bg-[#ddcccc]">
                  <span className="vault-label text-[#141414]/60 block">Hardware Identity</span>
                </th>
                <th className="p-4 text-left bg-[#eedcdc]">
                  <span className="vault-label text-[#141414]/60 block">Current State</span>
                </th>
                <th className="p-4 text-left bg-[#e6d2d2]">
                  <span className="vault-label text-[#141414]/60 block">Match Status</span>
                </th>
                <th className="p-4 text-left bg-[#e1d5d5]">
                  <span className="vault-label text-[#141414]/60 block">Execution</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/10">
              {filteredItems.map(item => {
                const result = results.find(r => r.id === item.id);
                const matchedFile = getMatchedFile(item);
                const isSelected = selectedIds.includes(item.id);

                return (
                  <tr key={item.id} className={cn(
                    "hover:bg-[#141414]/5 transition-colors",
                    isSelected && "bg-[#FF6321]/5"
                  )}>
                    <td className="p-3">
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => toggleSelect(item.id)}
                      />
                    </td>
                    <td className="p-3">
                      <div className="vault-value text-xs">{item.name}</div>
                      <div className="vault-label mb-0 text-[9px]">{item.modelNumber}</div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "px-2 py-0.5 font-mono text-[8px] uppercase font-bold border",
                          item.imageStatus === 'approved' ? "bg-green-100 border-green-500 text-green-700" :
                          item.imageStatus === 'pending' ? "bg-yellow-100 border-yellow-500 text-yellow-700" :
                          item.imageStatus === 'rejected' ? "bg-red-100 border-red-500 text-red-700" :
                          "bg-gray-100 border-gray-500 text-gray-700"
                        )}>
                          {item.imageStatus}
                        </div>
                        {(item.imageStatus === 'missing' || item.imageStatus === 'rejected') && (
                          <button 
                            onClick={() => handleGenerateAIImage(item)}
                            disabled={generatingAI.includes(item.id)}
                            className="p-1 text-[#FF6321] hover:bg-[#FF6321]/10 rounded transition-all disabled:opacity-50"
                            title="Generate AI Image"
                          >
                            {generatingAI.includes(item.id) ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Sparkles size={12} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      {matchedFile ? (
                        <div className="flex flex-col">
                          <span className="vault-value text-[10px] text-[#FF6321]">{matchedFile.name}</span>
                          <span className="vault-label mb-0 text-[8px]">Auto-Matched</span>
                        </div>
                      ) : (
                        <span className="vault-label mb-0 text-[#141414]/20">No Match</span>
                      )}
                    </td>
                    <td className="p-3">
                      {result && (
                        result.success ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle2 size={14} />
                            <span className="vault-label mb-0 text-green-600">Success</span>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1 text-red-500" title={result.error}>
                              <AlertCircle size={14} />
                              <span className="vault-label mb-0 text-red-500">Failed</span>
                            </div>
                            <button 
                              onClick={() => retryItem(item.id)}
                              disabled={isProcessing}
                              className="text-[8px] font-mono uppercase tracking-tighter text-[#FF6321] hover:underline text-left disabled:opacity-50"
                            >
                              Retry
                            </button>
                          </div>
                        )
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      {results.length > 0 && !isProcessing && (
        <div className="p-4 bg-[#141414]/5 border-2 border-[#141414] flex items-center justify-between">
          <div className="flex gap-6">
            <div className="flex flex-col">
              <span className="vault-label mb-0">Success</span>
              <span className="vault-value text-green-600">{results.filter(r => r.success).length}</span>
            </div>
            <div className="flex flex-col">
              <span className="vault-label mb-0">Errors</span>
              <span className="vault-value text-red-600">{results.filter(r => !r.success).length}</span>
            </div>
          </div>
          <button 
            onClick={() => setResults([])}
            className="p-2 hover:bg-[#141414]/10 transition-all"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
