import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Pin, 
  Trash2, 
  Calendar, 
  BookOpen, 
  MoreVertical,
  ChevronRight,
  StickyNote,
  Clock
} from 'lucide-react';
import { useApp } from '../AppContext';
import { Note, Topic } from '../types';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

const NoteCard = ({ note, topics, updateNote, deleteNote }: any) => (
  <div className={cn(
    "bg-white p-6 rounded-3xl border transition-all group flex flex-col h-full",
    note.isPinned ? "border-amber-200 shadow-md ring-1 ring-amber-50" : "border-slate-100 shadow-sm hover:shadow-lg hover:border-blue-100"
  )}>
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className={cn(
          "p-2.5 rounded-2xl transition-colors",
          note.isPinned ? "bg-amber-100 text-amber-600" : "bg-blue-50 text-blue-600"
        )}>
          <StickyNote className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">{note.title}</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
            {format(new Date(note.createdAt), 'MMM d, yyyy')}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button 
          onClick={() => updateNote(note.id, { isPinned: !note.isPinned })}
          className={cn(
            "p-2 rounded-xl transition-all",
            note.isPinned ? "text-amber-600 bg-amber-50" : "text-slate-300 hover:text-amber-600 hover:bg-amber-50"
          )}
        >
          <Pin className={cn("w-4 h-4", note.isPinned && "fill-amber-600")} />
        </button>
        <button 
          onClick={() => deleteNote(note.id)}
          className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>

    <div className="flex-1">
      <p className="text-sm text-slate-600 line-clamp-4 leading-relaxed whitespace-pre-wrap">
        {note.content}
      </p>
    </div>

    {(note.topicId || note.classDate) && (
      <div className="mt-6 pt-4 border-t border-slate-50 flex flex-wrap gap-2">
        {note.topicId && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold border border-blue-100">
            <BookOpen className="w-3 h-3" />
            <span className="truncate max-w-[120px]">
              {topics.find(t => t.id === note.topicId)?.title}
            </span>
          </div>
        )}
        {note.classDate && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100">
            <Calendar className="w-3 h-3" />
            <span>{format(new Date(note.classDate), 'MMM d')}</span>
          </div>
        )}
      </div>
    )}
  </div>
);

export const Notes: React.FC = () => {
  const { notes, topics, addNote, updateNote, deleteNote } = useApp();
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    topicId: '',
    classDate: format(new Date(), 'yyyy-MM-dd')
  });

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(search.toLowerCase()) ||
    note.content.toLowerCase().includes(search.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const otherNotes = filteredNotes.filter(n => !n.isPinned);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    addNote(newNote);
    setNewNote({
      title: '',
      content: '',
      topicId: '',
      classDate: format(new Date(), 'yyyy-MM-dd')
    });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Study Notes</h1>
          <p className="text-slate-500 mt-1">Organize your thoughts, class summaries, and PLC logic ideas.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <Plus className="w-5 h-5" />
          <span>New Note</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        <input 
          type="text"
          placeholder="Search notes by title or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Pinned Notes Section */}
      {pinnedNotes.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-amber-600">
            <Pin className="w-4 h-4 fill-amber-600" />
            <h2 className="text-sm font-bold uppercase tracking-widest">Pinned Notes</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pinnedNotes.map(note => <NoteCard key={note.id} note={note} topics={topics} updateNote={updateNote} deleteNote={deleteNote} />)}
          </div>
        </div>
      )}

      {/* All Notes Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-4 h-4" />
          <h2 className="text-sm font-bold uppercase tracking-widest">Recent Notes</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {otherNotes.map(note => <NoteCard key={note.id} note={note} topics={topics} updateNote={updateNote} deleteNote={deleteNote} />)}
          
          {filteredNotes.length === 0 && (
            <div className="col-span-full bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
              <div className="bg-white w-16 h-16 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-4">
                <StickyNote className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">No notes found</h3>
              <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
                Start capturing your learning today. Create your first note by clicking the button above.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Note Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Create New Note</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleAddNote} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Note Title</label>
                <input 
                  type="text"
                  required
                  value={newNote.title}
                  onChange={e => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="e.g. TON Timer Logic Explanation"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Topic (Optional)</label>
                  <select 
                    value={newNote.topicId}
                    onChange={e => setNewNote({ ...newNote, topicId: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none"
                  >
                    <option value="">Select Topic</option>
                    {topics.map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Class Date</label>
                  <input 
                    type="date"
                    value={newNote.classDate}
                    onChange={e => setNewNote({ ...newNote, classDate: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Content</label>
                <textarea 
                  required
                  value={newNote.content}
                  onChange={e => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Write your note here... supports multi-line text."
                  className="w-full h-64 p-4 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none"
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
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
