import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  CheckCircle2, 
  Circle, 
  Clock, 
  FileText, 
  Paperclip,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Plus
} from 'lucide-react';
import { useApp } from '../AppContext';
import { Topic, Status } from '../types';
import { cn } from '../lib/utils';

export const Curriculum: React.FC = () => {
  const { topics, updateTopic, addTopic, cleanDuplicates, user, loading, files } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [sortBy, setSortBy] = useState<'order' | 'title'>('order');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newTopic, setNewTopic] = useState({ title: '', description: '', module: 'Custom' });

  if (loading && topics.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading curriculum...</p>
      </div>
    );
  }

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.title) return;
    await addTopic(newTopic);
    setNewTopic({ title: '', description: '', module: 'Custom' });
    setIsAdding(false);
  };

  const filteredTopics = topics
    .filter(t => {
      const title = t.title || '';
      const description = t.description || '';
      const matchesSearch = title.toLowerCase().includes(search.toLowerCase()) || 
                           description.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === 'all' || t.status === filter;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return a.orderIndex - b.orderIndex;
    });

  const statusColors = {
    'not started': 'bg-slate-100 text-slate-600',
    'ongoing': 'bg-blue-100 text-blue-600',
    'completed': 'bg-emerald-100 text-emerald-600'
  };

  const statusIcons = {
    'not started': Circle,
    'ongoing': Clock,
    'completed': CheckCircle2
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Curriculum</h1>
          <p className="text-slate-500 mt-1">Master all 30 topics of PLC & Industrial Automation.</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4">
          {user && (
            <button 
              onClick={() => setIsAdding(true)}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
            >
              <Plus className="w-5 h-5" />
              <span>Add Topic</span>
            </button>
          )}
          {user && (
            <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
            {(['all', 'not started', 'ongoing', 'completed'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all",
                  filter === s ? "bg-blue-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>

      {/* Add Topic Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Add Custom Topic</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleAddTopic} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Topic Title</label>
                <input 
                  type="text"
                  required
                  value={newTopic.title}
                  onChange={e => setNewTopic({ ...newTopic, title: e.target.value })}
                  placeholder="e.g. Advanced PID Tuning"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Module / Category</label>
                <input 
                  type="text"
                  value={newTopic.module}
                  onChange={e => setNewTopic({ ...newTopic, module: e.target.value })}
                  placeholder="e.g. Advanced"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                <textarea 
                  value={newTopic.description}
                  onChange={e => setNewTopic({ ...newTopic, description: e.target.value })}
                  placeholder="Briefly describe what this topic covers..."
                  className="w-full h-24 p-4 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-200 transition-all resize-none"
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
                  Add Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {!user && (
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center gap-4">
          <div className="bg-blue-100 p-2 rounded-xl">
            <Clock className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-blue-900">Public View</p>
            <p className="text-xs text-blue-700">Login with Google to track your progress and save notes.</p>
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text"
            placeholder="Search topics or descriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
          <Filter className="w-4 h-4 text-slate-400" />
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent text-xs font-bold text-slate-600 focus:outline-none cursor-pointer"
          >
            <option value="order">Sort by Order</option>
            <option value="title">Sort by Title</option>
          </select>
        </div>
      </div>

      {/* Topics List */}
      <div className="grid gap-4">
        {filteredTopics.length > 0 ? filteredTopics.map((topic) => {
          const StatusIcon = statusIcons[topic.status];
          const isExpanded = expandedId === topic.id;

          return (
            <div 
              key={topic.id}
              className={cn(
                "bg-white rounded-3xl border transition-all duration-300 overflow-hidden",
                isExpanded ? "border-blue-200 shadow-lg ring-1 ring-blue-50" : "border-slate-100 shadow-sm hover:border-slate-200"
              )}
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer group"
                onClick={() => setExpandedId(isExpanded ? null : topic.id)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={cn("p-2.5 rounded-2xl transition-colors", statusColors[topic.status])}>
                    <StatusIcon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                        Topic {topic.orderIndex}
                      </span>
                      <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                        {topic.module}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">{topic.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{topic.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 ml-4">
                  {topic.isRevised && (
                    <div className="bg-amber-100 p-1.5 rounded-lg" title="Revised">
                      <RotateCcw className="w-4 h-4 text-amber-600" />
                    </div>
                  )}
                  <div className={cn(
                    "p-1.5 rounded-full transition-colors",
                    isExpanded ? "bg-blue-50 text-blue-600" : "text-slate-300 group-hover:text-slate-500"
                  )}>
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-6 pt-2 border-t border-slate-50 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                  {user ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Status Selection */}
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Topic Status</label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['not started', 'ongoing', 'completed'] as Status[]).map((s) => (
                              <button
                                key={s}
                                onClick={() => updateTopic(topic.id, { status: s })}
                                className={cn(
                                  "py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight border transition-all",
                                  topic.status === s 
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md" 
                                    : "bg-white text-slate-500 border-slate-100 hover:border-slate-200"
                                )}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Revision Toggle */}
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Revision Status</label>
                          <button
                            onClick={() => updateTopic(topic.id, { isRevised: !topic.isRevised })}
                            className={cn(
                              "w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 border transition-all",
                              topic.isRevised 
                                ? "bg-amber-50 text-amber-600 border-amber-200" 
                                : "bg-white text-slate-400 border-slate-100 hover:border-slate-200"
                            )}
                          >
                            <RotateCcw className={cn("w-4 h-4", topic.isRevised && "animate-spin-slow")} />
                            <span>{topic.isRevised ? "Marked as Revised" : "Mark for Revision"}</span>
                          </button>
                        </div>
                      </div>

                      {/* Notes Area */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Quick Notes
                          </label>
                        </div>
                        <textarea 
                          value={topic.notes}
                          onChange={(e) => updateTopic(topic.id, { notes: e.target.value })}
                          placeholder="Add your study notes for this topic..."
                          className="w-full h-32 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-200 transition-all resize-none"
                        />
                      </div>

                      {/* Attached Files Section */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                          <Paperclip className="w-4 h-4" />
                          Attached Files
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {files.filter(f => f.topicId === topic.id).length > 0 ? (
                            files.filter(f => f.topicId === topic.id).map(file => (
                              <a 
                                key={file.id}
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 hover:border-blue-200 transition-all group/file"
                              >
                                <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-100 group-hover/file:text-blue-600">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-slate-700 truncate">{file.name}</p>
                                  <p className="text-[10px] text-slate-400 uppercase font-bold">{file.type}</p>
                                </div>
                              </a>
                            ))
                          ) : (
                            <div className="col-span-full py-4 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                              <p className="text-xs text-slate-400 italic">No files attached to this topic yet.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-4 text-center">
                      <p className="text-sm text-slate-500 italic">Login to add notes and track your progress for this topic.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        }) : (
          <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
            <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No topics found</h3>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filter criteria.</p>
            {user?.email === 'mamunsikder231@gmail.com' && (
              <button 
                onClick={async () => {
                  if (window.confirm('Are you sure you want to delete duplicate topics from the database?')) {
                    await cleanDuplicates();
                    window.location.reload();
                  }
                }}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-700 transition-all"
              >
                Clean Duplicates (Admin)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
