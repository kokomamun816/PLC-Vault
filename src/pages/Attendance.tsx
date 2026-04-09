import React, { useState } from 'react';
import { 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Check,
  Minus,
  Plus,
  X,
  StickyNote
} from 'lucide-react';
import { useApp } from '../AppContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isFuture, startOfToday, getDay } from 'date-fns';
import { cn } from '../lib/utils';
import { COURSE_INFO } from '../constants';

export const Attendance: React.FC = () => {
  const { attendance, markAttendance } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [note, setNote] = useState('');

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const absentCount = attendance.filter(a => a.status === 'absent').length;
  const normalCount = attendance.filter(a => a.status === 'normal').length;
  const cancelledCount = attendance.filter(a => a.status === 'cancelled').length;
  
  const totalClassDays = attendance.filter(a => a.status !== 'cancelled').length;
  const percentage = totalClassDays > 0 ? Math.round(((presentCount + normalCount) / totalClassDays) * 100) : 0;

  const getStatus = (date: Date) => {
    const record = attendance.find(a => isSameDay(new Date(a.date), date));
    return record?.status;
  };

  const getNote = (date: Date) => {
    const record = attendance.find(a => isSameDay(new Date(a.date), date));
    return record?.note;
  };

  const handleStatusSelect = (status: 'present' | 'absent' | 'normal' | 'cancelled') => {
    if (!selectedDate) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    markAttendance(dateStr, status, note);
    setSelectedDate(null);
    setNote('');
  };

  const isClassDay = (date: Date) => {
    const dayName = format(date, 'EEEE');
    return COURSE_INFO.classDays.includes(dayName);
  };

  return (
    <div className="space-y-8">
      <div className="mb-12">
        <h1 className="font-serif italic text-5xl text-[#141414] mb-2">Attendance</h1>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#141414]/40">Presence Tracking & Analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 mb-4">Overall Presence</p>
          <div className="flex items-end gap-4">
            <h3 className="font-serif italic text-5xl">{percentage}%</h3>
            <div className="mb-2">
              <TrendingUp className={cn("w-6 h-6", percentage >= 80 ? "text-green-600" : "text-red-600")} />
            </div>
          </div>
        </div>
        <div className="bg-white border border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 mb-4">Days Present</p>
          <h3 className="font-serif italic text-5xl text-green-600">{presentCount}</h3>
        </div>
        <div className="bg-white border border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 mb-4">Days Absent</p>
          <h3 className="font-serif italic text-5xl text-red-600">{absentCount}</h3>
        </div>
      </div>

      {/* Calendar Section */}
      <div className="bg-white border border-[#141414] p-8">
        <div className="flex items-center justify-between mb-12">
          <h2 className="font-serif italic text-3xl">{format(currentMonth, 'MMMM yyyy')}</h2>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
              className="p-2 border border-[#141414] hover:bg-[#141414] hover:text-white transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
              className="p-2 border border-[#141414] hover:bg-[#141414] hover:text-white transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 pb-4">
              {day}
            </div>
          ))}
          
          {Array.from({ length: monthStart.getDay() }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {days.map(day => {
            const status = getStatus(day);
            const future = isFuture(day);
            const today = isSameDay(day, startOfToday());
            const classDay = isClassDay(day);
            const dayNote = getNote(day);

            return (
              <button
                key={day.toISOString()}
                disabled={future}
                onClick={() => {
                  setSelectedDate(day);
                  setNote(dayNote || '');
                }}
                className={cn(
                  "aspect-square border border-[#141414] flex flex-col items-center justify-center gap-1 transition-all relative group",
                  future ? "opacity-10 cursor-not-allowed" : "cursor-pointer hover:shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:-translate-y-0.5",
                  !status && !future && classDay && "bg-[#FF6321]/5 border-dashed",
                  status === 'present' && "bg-green-500 text-white border-green-600",
                  status === 'absent' && "bg-red-500 text-white border-red-600",
                  status === 'normal' && "bg-blue-500 text-white border-blue-600",
                  status === 'cancelled' && "bg-[#141414]/10 text-[#141414]/40",
                  today && !status && "border-2 border-[#FF6321]"
                )}
              >
                <span className="font-mono text-sm font-bold">{format(day, 'd')}</span>
                {status === 'present' && <CheckCircle2 className="w-3 h-3" />}
                {status === 'absent' && <XCircle className="w-3 h-3" />}
                {status === 'normal' && <Check className="w-3 h-3" />}
                {status === 'cancelled' && <Minus className="w-3 h-3" />}
                {dayNote && <div className="absolute top-1 right-1 w-1 h-1 bg-current rounded-full" />}
                {classDay && !status && !future && (
                  <div className="absolute bottom-1 font-mono text-[6px] uppercase tracking-tighter opacity-40">Class</div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-12 pt-8 border-t border-[#141414]/10 flex flex-wrap gap-8 justify-center">
          {[
            { label: 'Present', color: 'bg-green-500' },
            { label: 'Absent', color: 'bg-red-500' },
            { label: 'Normal', color: 'bg-blue-500' },
            { label: 'Cancelled', color: 'bg-[#141414]/10' },
            { label: 'Class Day', color: 'bg-[#FF6321]/5 border border-dashed border-[#141414]' }
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div className={cn("w-3 h-3", item.color)} />
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/60">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Status Selection Modal */}
      {selectedDate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm">
          <div className="bg-white border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] w-full max-w-md p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="font-serif italic text-3xl">Mark Attendance</h3>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 mt-1">
                  {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
              <button onClick={() => setSelectedDate(null)} className="p-2 hover:bg-[#141414]/5 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4 mb-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: 'present', label: 'Present', icon: CheckCircle2, color: 'hover:bg-green-500 hover:text-white' },
                  { id: 'absent', label: 'Absent', icon: XCircle, color: 'hover:bg-red-500 hover:text-white' },
                  { id: 'normal', label: 'Normal', icon: Check, color: 'hover:bg-blue-500 hover:text-white' },
                  { id: 'cancelled', label: 'Cancelled', icon: Minus, color: 'hover:bg-[#141414] hover:text-white' }
                ].map(status => (
                  <button 
                    key={status.id}
                    onClick={() => handleStatusSelect(status.id as any)}
                    className={cn(
                      "flex items-center gap-3 p-4 border border-[#141414] font-mono text-[10px] uppercase tracking-widest transition-all",
                      status.color,
                      getStatus(selectedDate) === status.id ? "bg-[#141414] text-white" : "bg-white"
                    )}
                  >
                    <status.icon className="w-4 h-4" />
                    {status.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Notes (Optional)</label>
                <div className="relative">
                  <StickyNote className="absolute left-3 top-3 w-4 h-4 text-[#141414]/40" />
                  <textarea 
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note about this day..."
                    className="w-full pl-10 pr-4 py-3 border border-[#141414] font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[#FF6321] min-h-[100px]"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={() => setSelectedDate(null)}
              className="w-full py-4 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#141414] text-[#E4E3E0] p-8 flex items-start gap-6">
        <AlertCircle className="w-8 h-8 text-[#FF6321] shrink-0" />
        <div>
          <h4 className="font-serif italic text-2xl mb-2">Attendance Policy</h4>
          <p className="font-mono text-xs leading-relaxed opacity-60">
            Maintain at least 80% attendance to stay eligible for the final PLC project certification. 
            Class days are {COURSE_INFO.classDays.join(', ')}. Click on any date to update its status or add notes.
          </p>
        </div>
      </div>
    </div>
  );
};
