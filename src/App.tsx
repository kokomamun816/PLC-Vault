import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Curriculum } from './pages/Curriculum';
import { Verification } from './pages/Verification';
import { FileLibrary } from './pages/FileLibrary';
import { Notes } from './pages/Notes';
import { Projects } from './pages/Projects';
import { Tasks } from './pages/Tasks';
import { Attendance } from './pages/Attendance';
import { Tools } from './pages/Tools';
import { HardwareLibrary } from './pages/HardwareLibrary';
import { HardwareDetailView } from './pages/HardwareDetailView';
import { ProjectExplorer } from './pages/ProjectExplorer';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import Login from './Login';
import ErrorBoundary from './components/ErrorBoundary';

const AppContent: React.FC = () => {
  const { user, loading, isAdmin } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#141414] border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#141414]/60">Verifying Identity...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={user ? <Dashboard /> : <Navigate to="/curriculum" replace />} />
          <Route path="curriculum" element={<Curriculum />} />
          <Route path="verification" element={user ? <Verification /> : <Login />} />
          <Route path="files" element={user ? <FileLibrary /> : <Login />} />
          <Route path="notes" element={user ? <Notes /> : <Login />} />
          <Route path="projects" element={user ? <Projects /> : <Login />} />
          <Route path="tasks" element={user ? <Tasks /> : <Login />} />
          <Route path="attendance" element={user ? <Attendance /> : <Login />} />
          <Route path="tools" element={user ? <Tools /> : <Login />} />
          <Route path="hardware" element={user ? <HardwareLibrary /> : <Login />} />
          <Route path="hardware/:slug" element={user ? <HardwareDetailView /> : <Login />} />
          <Route path="project-explorer" element={user ? <ProjectExplorer /> : <Login />} />
          <Route path="admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/" replace />} />
          <Route path="login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </AppProvider>
  );
}
