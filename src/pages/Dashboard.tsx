import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, 
  Calendar, 
  FileText, 
  File, 
  TrendingUp, 
  Target,
  ChevronRight,
  Plus,
  BarChart3
} from 'lucide-react';
import { useApp } from '../AppContext';
import { COURSE_INFO } from '../constants';
import { format, differenceInDays, addDays, isAfter, startOfToday } from 'date-fns';
import { cn } from '../lib/utils';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { topics, notes, files, tasks, projects, user, loading } = useApp();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      const today = startOfToday();
      const dayMap: Record<string, number> = {
        'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6
      };
      const classDayNumbers = COURSE_INFO.classDays.map(day => dayMap[day]);
      const currentDay = now.getDay();
      
      // Parse class time (e.g., "11:00 AM")
      const [timeStr, ampm] = COURSE_INFO.classTime.split(' ');
      const [hourStr, minuteStr] = timeStr.split(':');
      let classHour = parseInt(hourStr);
      const classMinute = parseInt(minuteStr);
      
      if (ampm === 'PM' && classHour !== 12) classHour += 12;
      if (ampm === 'AM' && classHour === 12) classHour = 0;

      let nextClassDate = null;
      
      // Check if there's a class today and if it hasn't passed yet
      if (classDayNumbers.includes(currentDay)) {
        const classToday = new Date(now);
        classToday.setHours(classHour, classMinute, 0, 0);
        if (isAfter(classToday, now)) {
          nextClassDate = classToday;
        }
      }

      if (!nextClassDate) {
        // Find the next class day in the future
        let minDays = 8;
        for (const classDay of classDayNumbers) {
          let diff = classDay - currentDay;
          if (diff <= 0) diff += 7;
          if (diff < minDays) {
            minDays = diff;
          }
        }
        nextClassDate = addDays(today, minDays);
        nextClassDate.setHours(classHour, classMinute, 0, 0);
      }

      const diffDays = differenceInDays(nextClassDate, today);
      if (diffDays === 0) {
        setCountdown(`Today at ${COURSE_INFO.classTime}`);
      } else if (diffDays === 1) {
        setCountdown(`Tomorrow at ${COURSE_INFO.classTime}`);
      } else {
        setCountdown(`${format(nextClassDate, 'EEEE, MMM d')} at ${COURSE_INFO.classTime}`);
      }
    };

    calculateCountdown();
    const timer = setInterval(calculateCountdown, 3600000); // Update every hour
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Loading your dashboard...</p>
      </div>
    );
  }

  const progress = topics.length > 0 
    ? Math.round((topics.filter(t => t.status === 'completed').length / topics.length) * 100)
    : 0;
  
  const projectProgress = projects.length > 0
    ? Math.round((projects.filter(p => p.status === 'completed').length / projects.length) * 100)
    : 0;

  const pendingTasks = tasks.filter(t => !t.completed);
  const recentNotes = notes.slice(0, 3);
  const recentFiles = files.slice(0, 3);

  const chartData = [
    { name: 'Topics', completed: topics.filter(t => t.status === 'completed').length, total: topics.length },
    { name: 'Projects', completed: projects.filter(p => p.status === 'completed').length, total: projects.length },
  ];

  const pieData = [
    { name: 'Completed Topics', value: topics.filter(t => t.status === 'completed').length, color: '#10b981' },
    { name: 'Remaining Topics', value: topics.length - topics.filter(t => t.status === 'completed').length, color: '#f1f5f9' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.displayName || user?.email?.split('@')[0] || ''}!
          </h1>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Study Progress Card */}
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

        {/* Project Progress Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-2 rounded-xl">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{projectProgress}%</span>
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Project Progress</h3>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-1000" 
                style={{ width: `${projectProgress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-2">
              {projects.filter(p => p.status === 'completed').length} of {projects.length} projects completed
            </p>
          </div>
        </div>

        {/* Schedule Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-slate-100 p-2 rounded-xl">
              <Calendar className="w-6 h-6 text-slate-600" />
            </div>
            <h3 className="font-bold text-slate-800">Schedule</h3>
          </div>
          <div className="space-y-2">
            {COURSE_INFO.classDays.map((day) => (
              <div key={day} className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-500">{day}</span>
                <span className="font-bold text-slate-800">{COURSE_INFO.classTime}</span>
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
              <h3 className="font-bold">Focus</h3>
            </div>
            <p className="text-blue-100 text-[10px] mb-4 line-clamp-2">
              {pendingTasks.length > 0 
                ? `${pendingTasks.length} tasks pending.`
                : "All caught up!"}
            </p>
            <button 
              onClick={() => navigate('/tasks')}
              className="w-full py-1.5 bg-white text-blue-600 rounded-xl font-bold text-[10px] hover:bg-blue-50 transition-colors"
            >
              Tasks
            </button>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Overall Completion
            </h3>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                />
                <Bar 
                  dataKey="completed" 
                  fill="#3b82f6" 
                  radius={[8, 8, 0, 0]} 
                  barSize={40}
                  name="Completed"
                />
                <Bar 
                  dataKey="total" 
                  fill="#f1f5f9" 
                  radius={[8, 8, 0, 0]} 
                  barSize={40}
                  name="Total"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Topic Breakdown</h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-500">Done</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-slate-100" />
              <span className="text-xs font-bold text-slate-500">Left</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">Recent Notes</h3>
            <button 
              onClick={() => navigate('/notes')}
              className="text-blue-600 text-sm font-bold flex items-center gap-1 hover:underline"
            >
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
            <button 
              onClick={() => navigate('/files')}
              className="text-blue-600 text-sm font-bold flex items-center gap-1 hover:underline"
            >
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
