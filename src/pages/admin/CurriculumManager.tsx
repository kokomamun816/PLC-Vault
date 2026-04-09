import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Save, 
  GripVertical, 
  Edit2, 
  X, 
  Check,
  RefreshCw,
  Search,
  Filter,
  Paperclip,
  FileText,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { PublicTopic } from '../../types';
import { cn } from '../../lib/utils';
import { motion, Reorder } from 'motion/react';

export const CurriculumManager: React.FC = () => {
  const { 
    topics, 
    updateCurriculumTopic, 
    deleteCurriculumTopic, 
    reorderCurriculumTopics, 
    cleanDuplicates, 
    addGlobalTopic,
    files,
    uploadFileWithProgress
  } = useApp();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PublicTopic>>({});
  const [isAdding, setIsAdding] = useState(false);
  const [newTopicForm, setNewTopicForm] = useState({ title: '', description: '', module: 'Core PLC' });
  
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'order' | 'title'>('order');

  // We only want to manage the "Public" part of the topics
  const publicTopics = topics.map(t => ({
    id: t.id,
    title: t.title,
    description: t.description,
    orderIndex: t.orderIndex,
    module: t.module,
    isVerified: t.isVerified
  }));

  const modules = Array.from(new Set(publicTopics.map(t => t.module)));

  const filteredTopics = publicTopics
    .filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                           t.description.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = moduleFilter === 'all' || t.module === moduleFilter;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return a.orderIndex - b.orderIndex;
    });

  const handleEdit = (topic: PublicTopic) => {
    setEditingId(topic.id);
    setEditForm(topic);
  };

  const handleSave = async () => {
    if (!editingId) return;
    await updateCurriculumTopic(editingId, editForm);
    setEditingId(null);
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addGlobalTopic(newTopicForm);
      setNewTopicForm({ title: '', description: '', module: 'Core PLC' });
      setIsAdding(false);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this topic? This will affect all students.')) {
      await deleteCurriculumTopic(id);
    }
  };

  const handleReorder = (newOrder: any[]) => {
    // Only allow reordering if not filtered or searched
    if (search || moduleFilter !== 'all' || sortBy !== 'order') {
      alert('Please clear search and filters to reorder topics.');
      return;
    }
    reorderCurriculumTopics(newOrder);
  };

  const handleFileUpload = async (topicId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      await uploadFileWithProgress(file, topicId, 'Curriculum');
      alert('File uploaded successfully!');
    } catch (error) {
      console.error('Upload failed', error);
      alert('Upload failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif italic text-xl text-[#141414]">Curriculum Management</h3>
        <div className="flex gap-2">
          <button 
            onClick={cleanDuplicates}
            className="flex items-center gap-2 px-3 py-1.5 border border-[#141414]/10 text-[#141414]/60 hover:text-[#141414] font-mono text-[10px] uppercase tracking-wider transition-colors"
          >
            <RefreshCw size={12} />
            Clean Duplicates
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-wider hover:bg-[#141414]/90 transition-colors"
          >
            <Plus size={12} />
            Add Topic
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#141414]/5 p-4 border border-[#141414]/10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/40" />
          <input 
            type="text" 
            placeholder="Search topics..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#141414]/40" />
          <select 
            value={moduleFilter}
            onChange={e => setModuleFilter(e.target.value)}
            className="flex-1 p-2 bg-white border border-[#141414]/10 font-mono text-xs focus:outline-none"
          >
            <option value="all">All Modules</option>
            {modules.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase text-[#141414]/40">Sort:</span>
          <select 
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="flex-1 p-2 bg-white border border-[#141414]/10 font-mono text-xs focus:outline-none"
          >
            <option value="order">Order Index</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Add Topic Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] p-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-serif italic text-2xl">Add New Topic</h4>
              <button onClick={() => setIsAdding(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleAddTopic} className="space-y-4">
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Title</label>
                <input 
                  type="text" 
                  required
                  value={newTopicForm.title}
                  onChange={e => setNewTopicForm({ ...newTopicForm, title: e.target.value })}
                  className="w-full p-3 border border-[#141414] font-mono text-xs focus:outline-none focus:ring-2 ring-[#141414]/5"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Module</label>
                <input 
                  type="text" 
                  required
                  value={newTopicForm.module}
                  onChange={e => setNewTopicForm({ ...newTopicForm, module: e.target.value })}
                  className="w-full p-3 border border-[#141414] font-mono text-xs focus:outline-none focus:ring-2 ring-[#141414]/5"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Description</label>
                <textarea 
                  value={newTopicForm.description}
                  onChange={e => setNewTopicForm({ ...newTopicForm, description: e.target.value })}
                  className="w-full p-3 border border-[#141414] font-mono text-xs h-24 focus:outline-none focus:ring-2 ring-[#141414]/5"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-4 bg-[#141414] text-white font-mono text-xs uppercase tracking-widest hover:bg-[#FF6321] transition-colors"
              >
                Create Topic
              </button>
            </form>
          </motion.div>
        </div>
      )}

      <div className="bg-white border border-[#141414]/10 overflow-hidden">
        <div className="grid grid-cols-[40px_1fr_150px_120px] gap-4 p-4 border-b border-[#141414]/10 bg-[#141414]/5 font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">
          <div></div>
          <div>Topic Title</div>
          <div>Module</div>
          <div className="text-right">Actions</div>
        </div>

        <Reorder.Group axis="y" values={filteredTopics} onReorder={handleReorder} className="divide-y divide-[#141414]/5">
          {filteredTopics.map((topic) => (
            <Reorder.Item 
              key={topic.id} 
              value={topic}
              className="grid grid-cols-[40px_1fr_150px_120px] gap-4 p-4 items-center hover:bg-[#141414]/[0.02] transition-colors bg-white"
            >
              <div className="cursor-grab active:cursor-grabbing text-[#141414]/20 hover:text-[#141414]/40 transition-colors">
                <GripVertical size={16} />
              </div>

              {editingId === topic.id ? (
                <div className="space-y-2">
                  <input 
                    type="text" 
                    value={editForm.title || ''} 
                    onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-2 py-1 border border-[#141414]/20 font-mono text-xs focus:outline-none focus:border-[#141414]"
                  />
                  <textarea 
                    value={editForm.description || ''} 
                    onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full px-2 py-1 border border-[#141414]/20 font-mono text-[10px] focus:outline-none focus:border-[#141414] h-20"
                  />
                </div>
              ) : (
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[8px] text-[#141414]/40">#{topic.orderIndex}</span>
                    <h4 className="text-sm font-medium text-[#141414] truncate">{topic.title}</h4>
                  </div>
                  <p className="text-[10px] text-[#141414]/40 truncate">{topic.description}</p>
                  
                  {/* File List */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {files.filter(f => f.topicId === topic.id).map(file => (
                      <div key={file.id} className="flex items-center gap-1 px-1.5 py-0.5 bg-[#141414]/5 border border-[#141414]/10 rounded font-mono text-[8px] text-[#141414]/60">
                        <FileText size={8} />
                        <span className="truncate max-w-[80px]">{file.name}</span>
                      </div>
                    ))}
                    <label className="cursor-pointer p-1 hover:bg-[#141414]/5 rounded transition-colors text-[#141414]/40 hover:text-[#141414]">
                      <Paperclip size={10} />
                      <input type="file" className="hidden" onChange={(e) => handleFileUpload(topic.id, e)} />
                    </label>
                  </div>
                </div>
              )}

              <div>
                {editingId === topic.id ? (
                  <input 
                    type="text" 
                    value={editForm.module || ''} 
                    onChange={e => setEditForm({ ...editForm, module: e.target.value })}
                    className="w-full px-2 py-1 border border-[#141414]/20 font-mono text-xs focus:outline-none focus:border-[#141414]"
                  />
                ) : (
                  <span className="px-2 py-0.5 bg-[#141414]/5 text-[#141414]/60 font-mono text-[9px] uppercase tracking-wider">
                    {topic.module}
                  </span>
                )}
              </div>

              <div className="flex justify-end gap-2">
                {editingId === topic.id ? (
                  <>
                    <button onClick={handleSave} className="p-1.5 text-green-600 hover:bg-green-50 transition-colors">
                      <Check size={14} />
                    </button>
                    <button onClick={() => setEditingId(null)} className="p-1.5 text-red-600 hover:bg-red-50 transition-colors">
                      <X size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleEdit(topic)} className="p-1.5 text-[#141414]/40 hover:text-[#141414] transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(topic.id)} className="p-1.5 text-[#141414]/40 hover:text-red-600 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </div>
    </div>
  );
};
