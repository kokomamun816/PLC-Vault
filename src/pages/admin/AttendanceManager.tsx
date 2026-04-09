import React, { useEffect, useState } from 'react';
import { 
  UserCheck, 
  Search, 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Check,
  X,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Minus,
  StickyNote
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { AttendanceRecord } from '../../types';
import { cn } from '../../lib/utils';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { format } from 'date-fns';

export const AttendanceManager: React.FC = () => {
  const { adminUpdateAttendance } = useApp();
  const [users, setUsers] = useState<{ uid: string; email: string; displayName: string }[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userAttendance, setUserAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [editNote, setEditNote] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      const snapshot = await getDocs(collection(db, 'users'));
      const userData = snapshot.docs.map(doc => ({
        uid: doc.id,
        email: doc.data().email,
        displayName: doc.data().displayName || doc.data().email?.split('@')[0]
      }));
      setUsers(userData);
    };
    fetchUsers();
  }, []);

  const fetchUserAttendance = async (uid: string) => {
    setLoading(true);
    setSelectedUser(uid);
    const snapshot = await getDocs(collection(db, `users/${uid}/attendance`));
    const attendance = snapshot.docs.map(doc => doc.data() as AttendanceRecord);
    setUserAttendance(attendance.sort((a, b) => b.date.localeCompare(a.date)));
    setLoading(false);
  };

  const handleUpdateStatus = async (uid: string, date: string, status: any, note: string) => {
    await adminUpdateAttendance(uid, date, status, note);
    // Refresh local state
    setUserAttendance(prev => prev.map(r => r.date === date ? { ...r, status, note } : r));
    setEditingRecord(null);
  };

  const calculateStats = (records: AttendanceRecord[]) => {
    const present = records.filter(r => r.status === 'present').length;
    const normal = records.filter(r => r.status === 'normal').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const total = records.filter(r => r.status !== 'cancelled').length;
    const percentage = total > 0 ? Math.round(((present + normal) / total) * 100) : 0;
    return { present, normal, absent, total, percentage };
  };

  const stats = calculateStats(userAttendance);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
      {/* User List */}
      <div className="bg-white border border-[#141414]/10 flex flex-col h-[700px]">
        <div className="p-4 border-b border-[#141414]/10 bg-[#141414]/5">
          <h3 className="font-serif italic text-lg text-[#141414]">Student Directory</h3>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#141414]/5">
          {users.map(user => (
            <button
              key={user.uid}
              onClick={() => fetchUserAttendance(user.uid)}
              className={cn(
                "w-full text-left p-4 transition-colors hover:bg-[#141414]/5",
                selectedUser === user.uid && "bg-[#141414]/5 border-l-2 border-[#141414]"
              )}
            >
              <p className="text-xs font-medium text-[#141414] truncate">{user.displayName}</p>
              <p className="text-[10px] text-[#141414]/40 truncate font-mono">{user.email}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Attendance Detail */}
      <div className="bg-white border border-[#141414]/10 flex flex-col h-[700px]">
        <div className="p-4 border-b border-[#141414]/10 bg-[#141414]/5 flex items-center justify-between">
          <h3 className="font-serif italic text-lg text-[#141414]">
            {selectedUser ? `Attendance: ${users.find(u => u.uid === selectedUser)?.displayName}` : 'Select a student'}
          </h3>
          {selectedUser && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <span className="font-mono text-[10px] uppercase text-[#141414]/40">Presence:</span>
                <span className={cn(
                  "font-mono text-xs font-bold",
                  stats.percentage >= 80 ? "text-green-600" : "text-red-600"
                )}>{stats.percentage}%</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!selectedUser ? (
            <div className="h-full flex flex-col items-center justify-center text-[#141414]/20">
              <UserCheck size={48} className="mb-4" />
              <p className="font-mono text-xs uppercase tracking-widest">Select a student to view records</p>
            </div>
          ) : loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#141414] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Stats Summary */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Present', value: stats.present, color: 'text-green-600' },
                  { label: 'Normal', value: stats.normal, color: 'text-blue-600' },
                  { label: 'Absent', value: stats.absent, color: 'text-red-600' },
                  { label: 'Total Days', value: stats.total, color: 'text-[#141414]' }
                ].map(s => (
                  <div key={s.label} className="p-3 border border-[#141414]/10 bg-[#141414]/[0.02]">
                    <p className="font-mono text-[8px] uppercase tracking-widest text-[#141414]/40 mb-1">{s.label}</p>
                    <p className={cn("font-serif italic text-xl", s.color)}>{s.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2">
                {userAttendance.map(record => (
                  <div key={record.date} className="group flex items-center justify-between p-4 border border-[#141414]/5 hover:border-[#141414]/20 transition-all bg-white">
                    <div className="flex items-center gap-6">
                      <div className="font-mono text-xs font-bold text-[#141414]">{record.date}</div>
                      <div className={cn(
                        "px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider",
                        record.status === 'present' && "bg-green-100 text-green-700",
                        record.status === 'absent' && "bg-red-100 text-red-700",
                        record.status === 'normal' && "bg-blue-100 text-blue-700",
                        record.status === 'cancelled' && "bg-gray-100 text-gray-700"
                      )}>
                        {record.status}
                      </div>
                      <div className="text-[10px] text-[#141414]/40 italic max-w-[200px] truncate">{record.note || 'No note'}</div>
                    </div>
                    <button 
                      onClick={() => {
                        setEditingRecord(record);
                        setEditNote(record.note || '');
                      }}
                      className="p-2 text-[#141414]/20 hover:text-[#141414] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingRecord && selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm">
          <div className="bg-white border border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] w-full max-w-md p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="font-serif italic text-3xl">Correct Attendance</h3>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 mt-1">
                  {editingRecord.date}
                </p>
              </div>
              <button onClick={() => setEditingRecord(null)} className="p-2 hover:bg-[#141414]/5 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: 'present', label: 'Present', icon: CheckCircle2, color: 'hover:bg-green-500 hover:text-white' },
                  { id: 'absent', label: 'Absent', icon: XCircle, color: 'hover:bg-red-500 hover:text-white' },
                  { id: 'normal', label: 'Normal', icon: Check, color: 'hover:bg-blue-500 hover:text-white' },
                  { id: 'cancelled', label: 'Cancelled', icon: Minus, color: 'hover:bg-[#141414] hover:text-white' }
                ].map(status => (
                  <button 
                    key={status.id}
                    onClick={() => handleUpdateStatus(selectedUser, editingRecord.date, status.id, editNote)}
                    className={cn(
                      "flex items-center gap-3 p-4 border border-[#141414] font-mono text-[10px] uppercase tracking-widest transition-all",
                      status.color,
                      editingRecord.status === status.id ? "bg-[#141414] text-white" : "bg-white"
                    )}
                  >
                    <status.icon className="w-4 h-4" />
                    {status.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Notes</label>
                <div className="relative">
                  <StickyNote className="absolute left-3 top-3 w-4 h-4 text-[#141414]/40" />
                  <textarea 
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-[#141414] font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[#FF6321] min-h-[100px]"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={() => setEditingRecord(null)}
              className="w-full py-4 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
