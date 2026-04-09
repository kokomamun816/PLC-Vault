import React, { useState } from 'react';
import { 
  Settings, Users, BookOpen, FileText, Wrench, 
  Plus, Trash2, Edit2, Save, X, ChevronRight,
  Database, Shield, Activity, RefreshCw
} from 'lucide-react';
import { useApp } from '../AppContext';
import { PublicTopic } from '../types';

export const Admin: React.FC = () => {
  const { 
    topics, attendance, files, isAdmin,
    updateCurriculumTopic, deleteCurriculumTopic, reorderCurriculumTopics,
    cleanDuplicates
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<'curriculum' | 'users' | 'files' | 'settings'>('curriculum');
  const [editingTopic, setEditingTopic] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PublicTopic>>({});

  if (!isAdmin) return null;

  const handleEditTopic = (topic: PublicTopic) => {
    setEditingTopic(topic.id);
    setEditForm(topic);
  };

  const handleSaveTopic = async () => {
    if (editingTopic) {
      await updateCurriculumTopic(editingTopic, editForm);
      setEditingTopic(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="font-serif italic text-5xl text-[#141414] mb-2">Admin Panel</h1>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#141414]/40">System Management & Content Control</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={cleanDuplicates}
            className="flex items-center gap-2 px-4 py-2 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414] hover:text-white transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Clean Duplicates
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Nav */}
        <div className="w-64 space-y-2">
          {[
            { id: 'curriculum', label: 'Curriculum', icon: BookOpen },
            { id: 'users', label: 'User Management', icon: Users },
            { id: 'files', label: 'File Library', icon: FileText },
            { id: 'settings', label: 'System Settings', icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 p-4 font-mono text-xs uppercase tracking-widest transition-all border ${
                activeTab === tab.id ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]' : 'bg-white border-transparent hover:border-[#141414]/20'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white border border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] p-8">
          {activeTab === 'curriculum' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="font-serif italic text-2xl">Manage Curriculum</h2>
                <button className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 font-mono text-[10px] uppercase tracking-widest hover:bg-[#FF6321] transition-colors">
                  <Plus className="w-4 h-4" /> Add Topic
                </button>
              </div>

              <div className="space-y-4">
                {topics.map((topic) => (
                  <div key={topic.id} className="border border-[#141414] p-4 flex items-center justify-between group hover:bg-[#141414]/5 transition-all">
                    {editingTopic === topic.id ? (
                      <div className="flex-1 flex gap-4 items-center">
                        <input 
                          type="text" 
                          value={editForm.title} 
                          onChange={e => setEditForm({...editForm, title: e.target.value})}
                          className="flex-1 p-2 border border-[#141414] font-mono text-sm"
                        />
                        <button onClick={handleSaveTopic} className="p-2 text-green-600 hover:bg-green-50"><Save className="w-5 h-5" /></button>
                        <button onClick={() => setEditingTopic(null)} className="p-2 text-red-600 hover:bg-red-50"><X className="w-5 h-5" /></button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-4">
                          <span className="font-mono text-xs text-[#141414]/40">{topic.orderIndex.toString().padStart(2, '0')}</span>
                          <div>
                            <h3 className="font-serif italic text-lg">{topic.title}</h3>
                            <p className="font-mono text-[10px] text-[#141414]/60">{topic.module}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEditTopic(topic)} className="p-2 hover:bg-[#141414]/10 transition-colors"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => deleteCurriculumTopic(topic.id)} className="p-2 hover:bg-red-50 text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="h-64 flex flex-col items-center justify-center text-center opacity-20">
              <Users className="w-12 h-12 mb-4" />
              <p className="font-mono text-xs uppercase tracking-widest">User management coming soon</p>
            </div>
          )}

          {activeTab === 'files' && (
            <div className="h-64 flex flex-col items-center justify-center text-center opacity-20">
              <FileText className="w-12 h-12 mb-4" />
              <p className="font-mono text-xs uppercase tracking-widest">Global file management coming soon</p>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-8">
              <h2 className="font-serif italic text-2xl">System Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 border border-[#141414] bg-[#E4E3E0]/30 space-y-4">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5" />
                    <h4 className="font-mono text-[10px] uppercase tracking-widest">Security</h4>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs">Public Registration</span>
                    <div className="w-12 h-6 bg-[#141414] rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
                <div className="p-6 border border-[#141414] bg-[#E4E3E0]/30 space-y-4">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5" />
                    <h4 className="font-mono text-[10px] uppercase tracking-widest">Maintenance</h4>
                  </div>
                  <button className="w-full py-2 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest">
                    Enter Maintenance Mode
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
