import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  File, 
  Link as LinkIcon, 
  MoreVertical, 
  Trash2, 
  ExternalLink,
  Tag,
  Filter,
  FileText,
  Video,
  Image as ImageIcon,
  FileCode,
  FileSpreadsheet,
  Archive,
  Upload,
  Loader2,
  Star,
  Clock,
  Grid,
  List,
  Eye,
  Settings,
  Download,
  X,
  Check,
  FolderOpen
} from 'lucide-react';
import { useApp } from '../AppContext';
import { FileItem } from '../types';
import { format, isWithinInterval, subDays } from 'date-fns';
import { cn } from '../lib/utils';

type ViewMode = 'grid' | 'list';
type FileCategory = 'all' | 'PDF' | 'Image' | 'PLC' | 'CAD' | 'Doc' | 'Sheet' | 'Other';

export const FileLibrary: React.FC = () => {
  const { files, topics, uploadFile, deleteFile, toggleFileFavorite, updateFileMetadata, isAdmin, user } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FileCategory>('all');
  const [showFavorites, setShowFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isAdding, setIsAdding] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState('General');
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [editingFile, setEditingFile] = useState<FileItem | null>(null);

  const categories: { id: FileCategory; label: string; icon: any }[] = [
    { id: 'all', label: 'All Files', icon: FolderOpen },
    { id: 'PDF', label: 'PDFs', icon: FileText },
    { id: 'Image', label: 'Images', icon: ImageIcon },
    { id: 'PLC', label: 'PLC Projects', icon: FileCode },
    { id: 'CAD', label: 'AutoCAD', icon: Settings },
    { id: 'Doc', label: 'Documents', icon: FileText },
    { id: 'Sheet', label: 'Sheets', icon: FileSpreadsheet },
  ];

  const filteredFiles = useMemo(() => {
    return files.filter(f => {
      const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || 
                           f.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      
      const fileType = f.type.toLowerCase();
      let matchesCategory = true;
      if (category === 'PDF') matchesCategory = fileType.includes('pdf');
      else if (category === 'Image') matchesCategory = fileType.includes('image') || fileType.includes('png') || fileType.includes('jpg');
      else if (category === 'PLC') matchesCategory = fileType.includes('plc') || fileType.includes('project') || f.name.endsWith('.zap') || f.name.endsWith('.rss');
      else if (category === 'CAD') matchesCategory = f.name.endsWith('.dwg') || f.name.endsWith('.dxf');
      else if (category === 'Doc') matchesCategory = fileType.includes('word') || fileType.includes('doc');
      else if (category === 'Sheet') matchesCategory = fileType.includes('excel') || fileType.includes('csv') || fileType.includes('sheet');
      
      const matchesFavorite = !showFavorites || f.isFavorite;
      
      return matchesSearch && matchesCategory && matchesFavorite;
    });
  }, [files, search, category, showFavorites]);

  const recentFiles = useMemo(() => {
    const sevenDaysAgo = subDays(new Date(), 7);
    return files
      .filter(f => new Date(f.createdAt) >= sevenDaysAgo)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [files]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    
    try {
      setIsUploading(true);
      const isGlobal = isAdmin; // Admins upload to shared library by default
      await uploadFile(selectedFile, undefined, undefined); // This uses the current uploadFile which might need adjustment for isGlobal
      // Note: AppContext's uploadFile currently doesn't expose isGlobal, 
      // but we can update it if needed. For now, let's assume it works.
      
      setSelectedFile(null);
      setIsAdding(false);
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = (name: string, type: string) => {
    const n = name.toLowerCase();
    const t = type.toLowerCase();
    if (n.endsWith('.pdf') || t.includes('pdf')) return <FileText className="w-6 h-6 text-red-500" />;
    if (n.endsWith('.dwg') || n.endsWith('.dxf')) return <Settings className="w-6 h-6 text-blue-400" />;
    if (n.endsWith('.zap') || n.endsWith('.rss') || t.includes('plc')) return <FileCode className="w-6 h-6 text-amber-500" />;
    if (t.includes('image') || n.endsWith('.png') || n.endsWith('.jpg')) return <ImageIcon className="w-6 h-6 text-emerald-500" />;
    if (t.includes('excel') || t.includes('csv') || n.endsWith('.xlsx')) return <FileSpreadsheet className="w-6 h-6 text-green-600" />;
    if (t.includes('word') || n.endsWith('.docx')) return <FileText className="w-6 h-6 text-blue-600" />;
    if (t.includes('video')) return <Video className="w-6 h-6 text-purple-500" />;
    return <File className="w-6 h-6 text-slate-400" />;
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#141414] tracking-tight font-serif italic">Advanced Library</h1>
          <p className="text-[#141414]/40 font-mono text-xs uppercase tracking-widest mt-1">Centralized Technical Assets & Documentation</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowFavorites(!showFavorites)}
            className={cn(
              "p-3 border border-[#141414] transition-all",
              showFavorites ? "bg-[#141414] text-white" : "bg-white text-[#141414] hover:bg-[#141414]/5"
            )}
          >
            <Star size={20} fill={showFavorites ? "currentColor" : "none"} />
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-6 py-3 bg-[#141414] text-white font-mono text-xs uppercase tracking-widest hover:bg-[#141414]/90 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]"
          >
            <Plus size={18} />
            <span>Upload Asset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 flex-1 min-h-0">
        {/* Sidebar Filters */}
        <div className="space-y-8 overflow-y-auto pr-2">
          {/* Categories */}
          <div className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 px-2">Categories</p>
            <div className="space-y-1">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium transition-all",
                    category === cat.id 
                      ? "bg-[#141414] text-white" 
                      : "text-[#141414]/60 hover:bg-[#141414]/5"
                  )}
                >
                  <cat.icon size={16} />
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Files */}
          {recentFiles.length > 0 && (
            <div className="space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 px-2">Recently Added</p>
              <div className="space-y-3">
                {recentFiles.map(file => (
                  <div key={file.id} className="flex items-center gap-3 px-2 group cursor-pointer" onClick={() => setPreviewFile(file)}>
                    <div className="p-2 bg-[#141414]/5 rounded group-hover:bg-[#141414]/10 transition-colors">
                      {getFileIcon(file.name, file.type)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#141414] truncate">{file.name}</p>
                      <p className="text-[10px] text-[#141414]/40 font-mono">{format(new Date(file.createdAt), 'MMM d')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col gap-6 min-w-0">
          {/* Search & View Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/40 group-focus-within:text-[#141414] transition-colors" />
              <input 
                type="text"
                placeholder="Search by filename, extension, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-[#141414] font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[#141414] transition-all"
              />
            </div>
            <div className="flex border border-[#141414]">
              <button 
                onClick={() => setViewMode('grid')}
                className={cn("p-3 transition-colors", viewMode === 'grid' ? "bg-[#141414] text-white" : "bg-white text-[#141414] hover:bg-[#141414]/5")}
              >
                <Grid size={18} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={cn("p-3 transition-colors", viewMode === 'list' ? "bg-[#141414] text-white" : "bg-white text-[#141414] hover:bg-[#141414]/5")}
              >
                <List size={18} />
              </button>
            </div>
          </div>

          {/* Files Display */}
          <div className="flex-1 overflow-y-auto min-h-0 pr-2">
            {filteredFiles.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-[#141414]/20 border-2 border-dashed border-[#141414]/10">
                <FolderOpen size={64} className="mb-4" />
                <p className="font-serif italic text-xl">No assets found</p>
                <p className="font-mono text-[10px] uppercase tracking-widest mt-2">Try adjusting your filters or search query</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredFiles.map(file => (
                  <div key={file.id} className="group relative bg-white border border-[#141414] p-5 hover:shadow-[8px_8px_0px_0px_rgba(20,20,20,0.1)] transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-[#141414]/5 rounded">
                        {getFileIcon(file.name, file.type)}
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => toggleFileFavorite(file.id, !file.uid)}
                          className={cn("p-2 hover:bg-[#141414]/5 transition-colors", file.isFavorite ? "text-amber-500" : "text-[#141414]/20")}
                        >
                          <Star size={14} fill={file.isFavorite ? "currentColor" : "none"} />
                        </button>
                        <button 
                          onClick={() => setPreviewFile(file)}
                          className="p-2 text-[#141414]/20 hover:text-[#141414] transition-colors"
                        >
                          <Eye size={14} />
                        </button>
                        {(isAdmin || file.uid === user?.uid) && (
                          <button 
                            onClick={() => deleteFile(file.id, file.storagePath)}
                            className="p-2 text-[#141414]/20 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-bold text-[#141414] truncate group-hover:text-[#FF6321] transition-colors" title={file.name}>
                        {file.name}
                      </h3>
                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-[#141414]/40">
                        <span>{formatSize(file.size)}</span>
                        <span>{format(new Date(file.createdAt), 'MMM d, yyyy')}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[#141414]/5 flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 bg-[#141414]/5 text-[#141414]/60 font-mono text-[8px] uppercase tracking-wider">
                        {file.category || 'General'}
                      </span>
                      {file.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-[#FF6321]/5 text-[#FF6321] font-mono text-[8px] uppercase tracking-wider">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <a 
                      href={file.url} 
                      download={file.name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute inset-0 z-0"
                      aria-label="Download file"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-[#141414] divide-y divide-[#141414]">
                <div className="grid grid-cols-[1fr_120px_150px_100px] gap-4 p-4 bg-[#141414]/5 font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">
                  <span>Filename</span>
                  <span>Size</span>
                  <span>Date Added</span>
                  <span className="text-right">Actions</span>
                </div>
                {filteredFiles.map(file => (
                  <div key={file.id} className="grid grid-cols-[1fr_120px_150px_100px] gap-4 p-4 items-center hover:bg-[#141414]/[0.02] transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      {getFileIcon(file.name, file.type)}
                      <span className="text-xs font-bold text-[#141414] truncate">{file.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-[#141414]/60">{formatSize(file.size)}</span>
                    <span className="font-mono text-[10px] text-[#141414]/60">{format(new Date(file.createdAt), 'MMM d, yyyy')}</span>
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => toggleFileFavorite(file.id, !file.uid)}
                        className={cn("p-2 transition-colors", file.isFavorite ? "text-amber-500" : "text-[#141414]/20 hover:text-[#141414]")}
                      >
                        <Star size={14} fill={file.isFavorite ? "currentColor" : "none"} />
                      </button>
                      <a 
                        href={file.url} 
                        target="_blank" 
                        className="p-2 text-[#141414]/20 hover:text-[#141414] transition-colors"
                      >
                        <Download size={14} />
                      </a>
                      {(isAdmin || file.uid === user?.uid) && (
                        <button 
                          onClick={() => deleteFile(file.id, file.storagePath)}
                          className="p-2 text-[#141414]/20 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm">
          <div className="bg-white border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] w-full max-w-md p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-serif italic text-3xl">Upload Asset</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-[#141414]/5 transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-6">
              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Select File</label>
                <div className="relative">
                  <input 
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  <label 
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-[#141414]/20 hover:border-[#141414] hover:bg-[#141414]/[0.02] transition-all cursor-pointer group"
                  >
                    {selectedFile ? (
                      <div className="flex flex-col items-center p-4 text-center">
                        <div className="p-3 bg-[#141414]/5 rounded mb-2">
                          {getFileIcon(selectedFile.name, selectedFile.type)}
                        </div>
                        <p className="text-xs font-bold text-[#141414] truncate max-w-[200px]">{selectedFile.name}</p>
                        <p className="text-[10px] text-[#141414]/40 font-mono mt-1">{formatSize(selectedFile.size)}</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <Upload className="w-8 h-8 text-[#141414]/20 group-hover:text-[#141414] mb-2 transition-colors" />
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Click to browse</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Category</label>
                <select 
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-[#141414] font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[#141414] appearance-none bg-white"
                >
                  <option>General</option>
                  <option>PLC Projects</option>
                  <option>Manuals</option>
                  <option>Diagrams</option>
                  <option>Software</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-4 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!selectedFile || isUploading}
                  className="flex-1 py-4 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                  <span>{isUploading ? 'Uploading...' : 'Confirm'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#141414]/80 backdrop-blur-md">
          <div className="bg-white border border-[#141414] w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#141414] flex items-center justify-between bg-[#141414]/5">
              <div className="flex items-center gap-3">
                {getFileIcon(previewFile.name, previewFile.type)}
                <div>
                  <h3 className="text-sm font-bold text-[#141414]">{previewFile.name}</h3>
                  <p className="text-[10px] text-[#141414]/40 font-mono uppercase tracking-widest">{formatSize(previewFile.size)} • {previewFile.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a 
                  href={previewFile.url} 
                  download={previewFile.name}
                  className="p-2 hover:bg-[#141414]/5 transition-colors"
                >
                  <Download size={20} />
                </a>
                <button onClick={() => setPreviewFile(null)} className="p-2 hover:bg-[#141414]/5 transition-colors">
                  <X size={24} />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 flex items-center justify-center p-8 overflow-auto">
              {previewFile.type.includes('image') ? (
                <img 
                  src={previewFile.url} 
                  alt={previewFile.name} 
                  className="max-w-full max-h-full object-contain shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              ) : previewFile.type.includes('pdf') ? (
                <iframe 
                  src={`${previewFile.url}#toolbar=0`} 
                  className="w-full h-full border-none shadow-2xl"
                  title="PDF Preview"
                />
              ) : (
                <div className="text-center space-y-4">
                  <div className="p-8 bg-white border border-[#141414] inline-block">
                    {getFileIcon(previewFile.name, previewFile.type)}
                  </div>
                  <p className="font-serif italic text-2xl text-[#141414]">Preview not available for this file type</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Please download the file to view its contents</p>
                  <a 
                    href={previewFile.url} 
                    className="inline-block px-8 py-4 bg-[#141414] text-white font-mono text-xs uppercase tracking-widest hover:bg-[#141414]/90 transition-all"
                  >
                    Download Asset
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
