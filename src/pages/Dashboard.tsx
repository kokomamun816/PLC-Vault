import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  FileText, 
  File, 
  TrendingUp, 
  Target,
  ChevronRight,
  Plus
} from 'lucide-react';
import { useApp } from '../AppContext';
import { COURSE_INFO } from '../constants';
import { format, differenceInDays, addDays, isAfter, startOfToday } from 'date-fns';
import { cn } from '../lib/utils';

export const Dashboard: React.FC = () => {
  const { topics, notes, files, tasks } = useApp();
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const calculateCountdown = () => {
      const today = startOfToday();
      const nextClassDate = addDays(today, (7 - today.getDay() + COURSE_INFO.classDays[0]) % 7 || 7);
      const diff = differenceInDays(nextClassDate, today);
      setCountdown(`${diff} days until next class`);
    };

    calculateCountdown();
    const timer = setInterval(calculateCountdown, 3600000); // Update every hour
    return () => clearInterval(timer);
  }, []);

  const progress = Math.round((topics.filter(t => t.status === 'completed').length / topics.length) * 100);
  const pendingTasks = tasks.filter(t => !t.completed);
  const recentNotes = notes.slice(0, 3);
  const recentFiles = files.slice(0, 3);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back!</h1>
          <p className="text-slate-500 mt-1">Here's what's happening with your PLC studies today.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Clock className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Next Class</p>
            <p className="text-sm font-bold text-slate-800">{countdown}</p>
          </div>
        </div>
      </div>

      {/* Top Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-emerald-100 p-2 rounded-xl">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{progress}%</span>
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Study Progress</h3>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-2">
              {topics.filter(t => t.status === 'completed').length} of {topics.length} topics completed
            </p>
          </div>
        </div>

        {/* Schedule Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-2 rounded-xl">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-800">Class Schedule</h3>
          </div>
          <div className="space-y-3">
            {['Sunday', 'Tuesday', 'Wednesday'].map((day, i) => (
              <div key={day} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-sm font-medium text-slate-600">{day}</span>
                <span className="text-xs font-bold text-blue-600">11:00 AM</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Focus */}
        <div className="bg-blue-600 p-6 rounded-3xl shadow-lg text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold">Today's Focus</h3>
            </div>
            <p className="text-blue-100 text-sm mb-4">
              {pendingTasks.length > 0 
                ? `You have ${pendingTasks.length} pending tasks to complete today.`
                : "All caught up! Why not review a completed topic?"}
            </p>
            <button className="w-full py-2 bg-white text-blue-600 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors">
              View Tasks
            </button>
          </div>
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">Recent Notes</h3>
            <button className="text-blue-600 text-sm font-bold flex items-center gap-1 hover:underline">
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid gap-4">
            {recentNotes.length > 0 ? recentNotes.map(note => (
              <div key={note.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-100 p-2 rounded-lg">
                      <FileText className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{note.title}</h4>
                      <p className="text-xs text-slate-400">{format(new Date(note.createdAt), 'MMM d, yyyy')}</p>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                <p className="text-slate-400 text-sm">No notes yet. Start writing!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Files */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">Recent Files</h3>
            <button className="text-blue-600 text-sm font-bold flex items-center gap-1 hover:underline">
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid gap-4">
            {recentFiles.length > 0 ? recentFiles.map(file => (
              <div key={file.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="bg-slate-100 p-2 rounded-lg">
                    <File className="w-5 h-5 text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">{file.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                        {file.type}
                      </span>
                      <span className="text-xs text-slate-400">{format(new Date(file.createdAt), 'MMM d')}</span>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                <p className="text-slate-400 text-sm">No files uploaded yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
