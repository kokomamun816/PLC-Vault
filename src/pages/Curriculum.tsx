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
  RotateCcw
} from 'lucide-react';
import { useApp } from '../AppContext';
import { Topic, Status } from '../types';
import { cn } from '../lib/utils';

export const Curriculum: React.FC = () => {
  const { topics, updateTopic } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredTopics = topics.filter(t => {
    const title = t.title || '';
    const description = t.description || '';
    const matchesSearch = title.toLowerCase().includes(search.toLowerCase()) || 
                         description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || t.status === filter;
    return matchesSearch && matchesFilter;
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
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        <input 
          type="text"
          placeholder="Search topics or descriptions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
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

                  {/* Files Area */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Paperclip className="w-4 h-4" />
                      Attached Files
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {topic.files.map((file, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-medium text-slate-600 border border-slate-200">
                          <FileText className="w-3 h-3" />
                          <span>{file.name}</span>
                        </div>
                      ))}
                      <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors border border-blue-100">
                        Add File
                      </button>
                    </div>
                  </div>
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
          </div>
        )}
      </div>
    </div>
  );
};
