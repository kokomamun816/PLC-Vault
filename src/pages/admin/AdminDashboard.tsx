import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  UserCheck, 
  FileText, 
  HelpCircle, 
  Settings, 
  Cpu, 
  AlertTriangle,
  Database,
  Trash2,
  Plus,
  Save,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { cn } from '../../lib/utils';
import { CurriculumManager } from './CurriculumManager';
import { AttendanceManager } from './AttendanceManager';
import { QuizManager } from './QuizManager';
import { DeviceManager } from './DeviceManager';
import { TroubleshootingManager } from './TroubleshootingManager';
import { HardwareManager } from './HardwareManager';

type AdminTab = 'curriculum' | 'attendance' | 'files' | 'quiz' | 'tools' | 'devices' | 'troubleshooting' | 'hardware';

export const AdminDashboard: React.FC = () => {
  const { isAdmin, user } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('curriculum');

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="bg-red-500/10 p-4 rounded-full mb-4">
          <AlertTriangle className="w-12 h-12 text-red-600" />
        </div>
        <h2 className="text-2xl font-serif italic text-[#141414] mb-2">Access Denied</h2>
        <p className="text-[#141414]/60 font-mono text-sm max-w-md">
          You do not have administrative privileges to access this panel. 
          Please contact the system administrator if you believe this is an error.
        </p>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: 'curriculum', label: 'Curriculum', icon: BookOpen },
    { id: 'attendance', label: 'Attendance', icon: UserCheck },
    { id: 'files', label: 'Files', icon: FileText },
    { id: 'quiz', label: 'Quizzes', icon: HelpCircle },
    { id: 'tools', label: 'PLC Tools', icon: Settings },
    { id: 'devices', label: 'Devices', icon: Cpu },
    { id: 'troubleshooting', label: 'Troubleshooting', icon: AlertTriangle },
    { id: 'hardware', label: 'Hardware Vault', icon: Database },
  ];

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#141414]/10 pb-6">
        <div>
          <h1 className="text-4xl font-serif italic text-[#141414] tracking-tight">Admin Control Panel</h1>
          <p className="text-[#141414]/60 font-mono text-xs uppercase tracking-widest mt-2">
            System Management & Content Orchestration
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 border border-[#141414]/10 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#141414]/60">
            Admin Session: {user?.email}
          </span>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:w-64 flex-shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 transition-all duration-200 whitespace-nowrap",
                  activeTab === tab.id
                    ? "bg-[#141414] text-[#E4E3E0] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]"
                    : "text-[#141414]/60 hover:bg-[#141414]/5 hover:text-[#141414]"
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="font-mono text-[10px] uppercase tracking-widest">{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 min-w-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'curriculum' && <CurriculumManager />}
            {activeTab === 'attendance' && <AttendanceManager />}
            {activeTab === 'files' && <div className="p-8 bg-white border border-[#141414]/10 text-center font-mono text-xs text-[#141414]/40">File Manager Coming Soon</div>}
            {activeTab === 'quiz' && <QuizManager />}
            {activeTab === 'tools' && <div className="p-8 bg-white border border-[#141414]/10 text-center font-mono text-xs text-[#141414]/40">Tool Manager Coming Soon</div>}
            {activeTab === 'devices' && <DeviceManager />}
            {activeTab === 'troubleshooting' && <TroubleshootingManager />}
            {activeTab === 'hardware' && <HardwareManager />}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
