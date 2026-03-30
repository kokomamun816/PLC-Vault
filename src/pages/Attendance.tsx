import React, { useState } from 'react';
import { 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../AppContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isFuture, startOfToday } from 'date-fns';
import { cn } from '../lib/utils';

export const Attendance: React.FC = () => {
  const { attendance, markAttendance } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const absentCount = attendance.filter(a => a.status === 'absent').length;
  const totalMarked = presentCount + absentCount;
  const percentage = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;

  const getStatus = (date: Date) => {
    const record = attendance.find(a => isSameDay(new Date(a.date), date));
    return record?.status;
  };

  const handleToggle = (date: Date) => {
    if (isFuture(date)) return;
    const dateStr = format(date, 'yyyy-MM-dd');
    const currentStatus = getStatus(date);
    
    if (!currentStatus) markAttendance(dateStr, 'present');
    else if (currentStatus === 'present') markAttendance(dateStr, 'absent');
    else markAttendance(dateStr, 'present');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Attendance Tracker</h1>
          <p className="text-slate-500 mt-1">Keep track of your class presence and maintain your percentage.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5">
          <div className="bg-blue-100 p-4 rounded-2xl">
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Attendance</p>
            <h3 className="text-3xl font-bold text-slate-900">{percentage}%</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5">
          <div className="bg-emerald-100 p-4 rounded-2xl">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Present</p>
            <h3 className="text-3xl font-bold text-slate-900">{presentCount} Days</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5">
          <div className="bg-red-100 p-4 rounded-2xl">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Absent</p>
            <h3 className="text-3xl font-bold text-slate-900">{absentCount} Days</h3>
          </div>
        </div>
      </div>

      {/* Calendar Section */}
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-900">{format(currentMonth, 'MMMM yyyy')}</h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
              className="p-2 hover:bg-slate-50 rounded-xl border border-slate-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <button 
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
              className="p-2 hover:bg-slate-50 rounded-xl border border-slate-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 md:gap-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest pb-4">
              {day}
            </div>
          ))}
          
          {/* Empty cells for padding */}
          {Array.from({ length: monthStart.getDay() }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {days.map(day => {
            const status = getStatus(day);
            const future = isFuture(day);
            const today = isSameDay(day, startOfToday());

            return (
              <button
                key={day.toISOString()}
                disabled={future}
                onClick={() => handleToggle(day)}
                className={cn(
                  "aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all relative border-2",
                  future ? "bg-slate-50/50 border-transparent opacity-30 cursor-not-allowed" : "cursor-pointer",
                  !status && !future && "bg-white border-slate-100 hover:border-blue-200 hover:bg-blue-50/30",
                  status === 'present' && "bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm shadow-emerald-100",
                  status === 'absent' && "bg-red-50 border-red-200 text-red-600 shadow-sm shadow-red-100",
                  today && !status && "ring-2 ring-blue-500 ring-offset-2"
                )}
              >
                <span className="text-sm font-bold">{format(day, 'd')}</span>
                {status === 'present' && <CheckCircle2 className="w-4 h-4" />}
                {status === 'absent' && <XCircle className="w-4 h-4" />}
                {today && <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-blue-600 rounded-full" />}
              </button>
            );
          })}
        </div>

        <div className="mt-8 pt-8 border-t border-slate-50 flex flex-wrap gap-6 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md bg-emerald-50 border border-emerald-200" />
            <span className="text-xs font-semibold text-slate-500">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md bg-red-50 border border-red-200" />
            <span className="text-xs font-semibold text-slate-500">Absent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md bg-white border border-slate-100" />
            <span className="text-xs font-semibold text-slate-500">Not Marked</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md border-2 border-blue-500" />
            <span className="text-xs font-semibold text-slate-500">Today</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex items-start gap-4">
        <AlertCircle className="w-6 h-6 text-blue-600 shrink-0" />
        <div>
          <h4 className="font-bold text-blue-900">Attendance Policy</h4>
          <p className="text-sm text-blue-700 mt-1 leading-relaxed">
            Maintain at least 80% attendance to stay eligible for the final PLC project certification. 
            Click on a date to toggle between Present, Absent, and Unmarked.
          </p>
        </div>
      </div>
    </div>
  );
};
