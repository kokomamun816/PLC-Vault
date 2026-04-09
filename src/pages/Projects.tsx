import React, { useState, useRef } from 'react';
import { 
  FolderKanban, 
  CheckCircle2, 
  Circle, 
  Clock, 
  FileText, 
  Paperclip,
  ChevronDown,
  ChevronUp,
  ListTodo,
  Plus,
  Trash2
} from 'lucide-react';
import { useApp } from '../AppContext';
import { Project, Status } from '../types';
import { cn } from '../lib/utils';

export const Projects: React.FC = () => {
  const { projects, updateProject } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all');

  const filteredProjects = projects.filter(p => 
    filterStatus === 'all' ? true : p.status === filterStatus
  );

  const handleFileClick = (projectId: string) => {
    setUploadingProjectId(projectId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingProjectId) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      const project = projects.find(p => p.id === uploadingProjectId);
      if (project) {
        const newFile = {
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type.split('/')[1]?.toUpperCase() || 'FILE',
          url: base64,
          createdAt: new Date().toISOString(),
          tags: []
        };
        updateProject(uploadingProjectId, {
          files: [...project.files, newFile]
        });
      }
      setUploadingProjectId(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteFile = (projectId: string, fileId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    updateProject(projectId, {
      files: project.files.filter(f => f.id !== fileId)
    });
  };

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

  const toggleChecklistItem = (projectId: string, itemId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    const newChecklist = project.checklist.map(item => 
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    
    updateProject(projectId, { checklist: newChecklist });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">PLC Projects</h1>
        <p className="text-slate-500 mt-1">Practical implementation of industrial automation logic.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'not started', 'ongoing', 'completed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-bold transition-all border",
              filterStatus === status
                ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100"
                : "bg-white text-slate-500 border-slate-100 hover:border-slate-200"
            )}
          >
            <span className="capitalize">{status}</span>
            {status !== 'all' && (
              <span className="ml-2 px-1.5 py-0.5 bg-black/10 rounded text-[10px]">
                {projects.filter(p => p.status === status).length}
              </span>
            )}
            {status === 'all' && (
              <span className="ml-2 px-1.5 py-0.5 bg-black/10 rounded text-[10px]">
                {projects.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange} 
      />
      <div className="grid gap-6">
        {filteredProjects.length > 0 ? filteredProjects.map((project) => {
          const StatusIcon = statusIcons[project.status];
          const isExpanded = expandedId === project.id;
          const completedTasks = project.checklist.filter(item => item.completed).length;
          const totalTasks = project.checklist.length;
          const progress = Math.round((completedTasks / totalTasks) * 100);

          return (
            <div 
              key={project.id}
              className={cn(
                "bg-white rounded-3xl border transition-all duration-300 overflow-hidden",
                isExpanded ? "border-blue-200 shadow-xl ring-1 ring-blue-50" : "border-slate-100 shadow-sm hover:border-slate-200"
              )}
            >
              <div 
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer group"
                onClick={() => setExpandedId(isExpanded ? null : project.id)}
              >
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div className={cn("p-3.5 rounded-2xl transition-colors", statusColors[project.status])}>
                    <FolderKanban className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">{project.name}</h3>
                    <p className="text-sm text-slate-400 mt-0.5 line-clamp-1">{project.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-8">
                  <div className="hidden sm:block text-right">
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">Progress</p>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-600">{progress}%</span>
                    </div>
                  </div>
                  <div className={cn(
                    "p-2 rounded-full transition-colors",
                    isExpanded ? "bg-blue-50 text-blue-600" : "text-slate-300 group-hover:text-slate-500"
                  )}>
                    {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-6 pb-8 pt-2 border-t border-slate-50 space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Status & Checklist */}
                    <div className="lg:col-span-2 space-y-8">
                      {/* Status Selection */}
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project Status</label>
                        <div className="grid grid-cols-3 gap-3">
                          {(['not started', 'ongoing', 'completed'] as Status[]).map((s) => (
                            <button
                              key={s}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateProject(project.id, { status: s });
                              }}
                              className={cn(
                                "py-3 rounded-2xl text-xs font-bold uppercase tracking-tight border transition-all flex items-center justify-center gap-2",
                                project.status === s 
                                  ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100" 
                                  : "bg-white text-slate-500 border-slate-100 hover:border-slate-200"
                              )}
                            >
                              {s === project.status && <CheckCircle2 className="w-4 h-4" />}
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Checklist */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <ListTodo className="w-4 h-4" />
                            Project Checklist
                          </label>
                          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
                            {completedTasks}/{totalTasks} Tasks
                          </span>
                        </div>
                        <div className="grid gap-2">
                          {project.checklist.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => toggleChecklistItem(project.id, item.id)}
                              className={cn(
                                "flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group/item",
                                item.completed 
                                  ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
                                  : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"
                              )}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                item.completed 
                                  ? "bg-emerald-500 border-emerald-500 text-white" 
                                  : "border-slate-200 group-hover/item:border-blue-400"
                              )}>
                                {item.completed && <CheckCircle2 className="w-4 h-4" />}
                              </div>
                              <span className={cn("font-medium", item.completed && "line-through opacity-60")}>
                                {item.text}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Notes & Files */}
                    <div className="space-y-8">
                      {/* Notes Area */}
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Project Notes
                        </label>
                        <textarea 
                          value={project.notes}
                          onChange={(e) => updateProject(project.id, { notes: e.target.value })}
                          placeholder="Add project-specific notes, logic details, or wiring info..."
                          className="w-full h-48 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-200 transition-all resize-none"
                        />
                      </div>

                      {/* Files Area */}
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                          <Paperclip className="w-4 h-4" />
                          Project Files
                        </label>
                        <div className="space-y-2">
                          {project.files.map((file, i) => (
                            <div key={file.id || i} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl text-xs font-medium text-slate-600">
                              <a 
                                href={file.url} 
                                download={file.name}
                                className="flex items-center gap-2 truncate hover:text-blue-600 transition-colors"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FileText className="w-4 h-4 text-blue-500" />
                                <span className="truncate">{file.name}</span>
                              </a>
                              <Trash2 
                                className="w-4 h-4 text-slate-300 hover:text-red-600 cursor-pointer transition-colors" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteFile(project.id, file.id);
                                }}
                              />
                            </div>
                          ))}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileClick(project.id);
                            }}
                            className="w-full py-3 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors border border-blue-100 flex items-center justify-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Project Resource</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
            <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No projects found</h3>
            <p className="text-slate-400 text-sm mt-1">
              {filterStatus === 'all' 
                ? "Initial projects are being set up for you." 
                : `No projects with status "${filterStatus}" found.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
