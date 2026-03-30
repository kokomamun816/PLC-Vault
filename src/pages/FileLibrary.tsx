import React, { useState } from 'react';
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
  FileCode
} from 'lucide-react';
import { useApp } from '../AppContext';
import { FileItem } from '../types';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export const FileLibrary: React.FC = () => {
  const { files, topics, addFile, deleteFile } = useApp();
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newFile, setNewFile] = useState({ name: '', url: '', type: 'PDF', topicId: '', tags: '' });

  const filteredFiles = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || 
                         f.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchesTopic = selectedTopic === 'all' || f.topicId === selectedTopic;
    return matchesSearch && matchesTopic;
  });

  const handleAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFile.name || !newFile.url) return;
    addFile({
      name: newFile.name,
      url: newFile.url,
      type: newFile.type,
      topicId: newFile.topicId || undefined,
      tags: newFile.tags.split(',').map(t => t.trim()).filter(t => t)
    });
    setNewFile({ name: '', url: '', type: 'PDF', topicId: '', tags: '' });
    setIsAdding(false);
  };

  const getFileIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('pdf')) return <FileText className="w-6 h-6 text-red-500" />;
    if (t.includes('video') || t.includes('mp4')) return <Video className="w-6 h-6 text-blue-500" />;
    if (t.includes('image') || t.includes('png') || t.includes('jpg')) return <ImageIcon className="w-6 h-6 text-emerald-500" />;
    if (t.includes('plc') || t.includes('project') || t.includes('code')) return <FileCode className="w-6 h-6 text-amber-500" />;
    return <File className="w-6 h-6 text-slate-400" />;
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">File Library</h1>
          <p className="text-slate-500 mt-1">Access all your PLC project files, docs, and resources.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <Plus className="w-5 h-5" />
          <span>Add Resource</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text"
            placeholder="Search by name or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <select 
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
          >
            <option value="all">All Topics</option>
            {topics.map(t => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Files Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFiles.map((file) => (
          <div key={file.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-blue-100 transition-all group flex flex-col h-full">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-slate-50 p-3 rounded-2xl group-hover:bg-blue-50 transition-colors">
                {getFileIcon(file.type)}
              </div>
              <div className="flex items-center gap-1">
                <a 
                  href={file.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button 
                  onClick={() => deleteFile(file.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="flex-1">
              <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">{file.name}</h3>
              <p className="text-xs text-slate-400 mt-1">Added on {format(new Date(file.createdAt), 'MMM d, yyyy')}</p>
              
              <div className="flex flex-wrap gap-1.5 mt-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                  {file.type}
                </span>
                {file.tags.map(tag => (
                  <span key={tag} className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100 flex items-center gap-1">
                    <Tag className="w-2 h-2" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {file.topicId && (
              <div className="mt-4 pt-4 border-t border-slate-50">
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">Topic</p>
                <p className="text-xs font-semibold text-slate-600 truncate">
                  {topics.find(t => t.id === file.topicId)?.title}
                </p>
              </div>
            )}
          </div>
        ))}

        {filteredFiles.length === 0 && (
          <div className="col-span-full bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
            <div className="bg-white w-16 h-16 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-4">
              <File className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No resources found</h3>
            <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
              Try adjusting your search or filters, or add a new resource to your library.
            </p>
          </div>
        )}
      </div>

      {/* Add File Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Add New Resource</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleAddFile} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resource Name</label>
                <input 
                  type="text"
                  required
                  value={newFile.name}
                  onChange={e => setNewFile({ ...newFile, name: e.target.value })}
                  placeholder="e.g. Star-Delta Wiring Diagram"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">URL / Link</label>
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="url"
                    required
                    value={newFile.url}
                    onChange={e => setNewFile({ ...newFile, url: e.target.value })}
                    placeholder="https://..."
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Type</label>
                  <select 
                    value={newFile.type}
                    onChange={e => setNewFile({ ...newFile, type: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none"
                  >
                    <option>PDF</option>
                    <option>Video</option>
                    <option>Image</option>
                    <option>PLC Code</option>
                    <option>Excel</option>
                    <option>Word</option>
                    <option>Google Doc</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Topic</label>
                  <select 
                    value={newFile.topicId}
                    onChange={e => setNewFile({ ...newFile, topicId: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none"
                  >
                    <option value="">Select Topic</option>
                    {topics.map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tags (comma separated)</label>
                <input 
                  type="text"
                  value={newFile.tags}
                  onChange={e => setNewFile({ ...newFile, tags: e.target.value })}
                  placeholder="e.g. wiring, automation, motor"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-md shadow-blue-100"
                >
                  Add Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
