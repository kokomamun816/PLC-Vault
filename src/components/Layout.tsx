import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  ShieldCheck,
  Library, 
  StickyNote, 
  FolderKanban, 
  CheckSquare, 
  UserCheck, 
  Share2,
  Menu,
  X,
  LogOut,
  Wrench,
  ShieldAlert,
  Wifi,
  WifiOff,
  RefreshCw
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp } from '../AppContext';
import { SyncStatus } from './SyncStatus';
import { OfflineStatus } from './OfflineStatus';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/curriculum', icon: BookOpen, label: 'Curriculum' },
  { to: '/hardware', icon: Library, label: 'Hardware Vault' },
  { to: '/project-explorer', icon: FolderKanban, label: 'Project Explorer' },
  { to: '/tools', icon: Wrench, label: 'PLC Tools' },
  { to: '/verification', icon: ShieldCheck, label: 'Verification' },
  { to: '/files', icon: FolderKanban, label: 'File Library' },
  { to: '/notes', icon: StickyNote, label: 'Notes' },
  { to: '/projects', icon: CheckSquare, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/attendance', icon: UserCheck, label: 'Attendance' },
];

export const Layout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const { user, logout, isAdmin, isOnline } = useApp();

  const filteredNavItems = navItems.filter(item => {
    if (item.to === '/curriculum') return true;
    if (!user) return false;
    return true;
  });

  if (isAdmin) {
    filteredNavItems.push({ to: '/admin', icon: ShieldAlert, label: 'Admin Panel' });
  }

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-[#141414] text-[#E4E3E0] p-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          <h1 className="font-serif italic text-[19px] text-[#eae1cb] font-bold">PLC Vault</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Sidebar (Desktop) */}
      <aside className={cn(
        "fixed inset-0 z-40 bg-white border-r border-[#141414]/10 w-64 transform transition-transform duration-300 md:relative md:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="hidden md:flex items-center gap-3 p-6 border-b border-[#141414]/10">
            <div className="bg-[#141414] p-2">
              <BookOpen className="w-6 h-6 text-[#E4E3E0]" />
            </div>
            <h1 className="font-serif italic text-xl text-[#141414] tracking-tight">PLC Vault</h1>
          </div>

          <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
            {filteredNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-4 py-3 transition-all duration-200 group",
                  isActive 
                    ? "bg-[#141414] text-[#E4E3E0] font-medium shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]" 
                    : "text-[#141414]/60 hover:bg-[#141414]/5 hover:text-[#141414]"
                )}
              >
                <item.icon className={cn("w-5 h-5 transition-colors")} />
                <span className="font-mono text-xs uppercase tracking-wider">{item.label}</span>
              </NavLink>
            ))}
            {!user && (
              <NavLink
                to="/login"
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-4 py-3 transition-all duration-200 group",
                  isActive 
                    ? "bg-[#141414] text-[#E4E3E0] font-medium shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]" 
                    : "text-[#141414]/60 hover:bg-[#141414]/5 hover:text-[#141414]"
                )}
              >
                <LogOut className="w-5 h-5" />
                <span className="font-mono text-xs uppercase tracking-wider">Login</span>
              </NavLink>
            )}
          </nav>

          <div className="p-4 border-t border-[#141414]/10 space-y-4">
            {/* Sync Indicator */}
            <div className="flex items-center justify-between px-2 py-1 bg-[#141414]/5 rounded font-mono text-[8px] uppercase tracking-widest">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="w-3 h-3 text-green-600" />
                ) : (
                  <WifiOff className="w-3 h-3 text-red-600" />
                )}
                <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
              </div>
              {isOnline && useApp().isSyncing && <RefreshCw className="w-3 h-3 text-[#141414]/40 animate-spin" />}
            </div>

            {user && (
              <div className="flex items-center gap-3 px-2 mb-4">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-[#141414]/20" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#141414]/10 flex items-center justify-center text-[#141414]/60 font-mono text-xs">
                    {user.email?.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-tighter text-[#141414] truncate">
                    {user.displayName || user.email?.split('@')[0]}
                  </p>
                  <p className="text-[8px] font-mono text-[#141414]/40 truncate">
                    Vault ID: {user.uid.slice(0, 8)}
                  </p>
                </div>
                <button 
                  onClick={logout}
                  className="p-1.5 text-[#141414]/40 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
            
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/90 transition-colors shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]">
              <Share2 className="w-3 h-3" />
              <span>Share Vault</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>

      <SyncStatus />
      <OfflineStatus />

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#141414]/10 flex justify-around items-center p-2 z-50 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        {filteredNavItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-1 p-2 transition-colors",
              isActive ? "text-[#141414]" : "text-[#141414]/40"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[8px] font-mono uppercase tracking-tighter">{item.label}</span>
          </NavLink>
        ))}
        {!user && (
          <NavLink
            to="/login"
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-1 p-2 transition-colors",
              isActive ? "text-[#141414]" : "text-[#141414]/40"
            )}
          >
            <LogOut className="w-5 h-5" />
            <span className="text-[8px] font-mono uppercase tracking-tighter">Login</span>
          </NavLink>
        )}
      </nav>

      {/* Backdrop for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};
