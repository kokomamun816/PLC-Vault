import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Database, 
  Cpu, 
  Activity, 
  Layers, 
  Tag, 
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  BarChart3,
  History,
  Clock
} from 'lucide-react';
import { HardwareService } from '../../services/hardwareService';
import { SeedService } from '../../services/seedService';
import { HardwareList } from '../../components/admin/HardwareList';
import { ImageBatchProcessor } from '../../components/admin/ImageBatchProcessor';
import { AssetAudit } from '../../components/admin/AssetAudit';
import { 
  HardwareComponent, 
  Sensor, 
  HardwareCategory, 
  HardwareBrand,
  ProjectTemplate 
} from '../../types';
import { cn } from '../../lib/utils';

type HardwareTab = 'components' | 'sensors' | 'categories' | 'brands' | 'projects' | 'batch' | 'audit';

export const HardwareManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HardwareTab>('components');
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSeeded, setIsSeeded] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [recentActivity, setRecentActivity] = useState<{ id: string, name: string, type: string, time: string }[]>([]);

  useEffect(() => {
    const checkSeeded = async () => {
      const seeded = await SeedService.isSeeded();
      setIsSeeded(seeded);
    };
    checkSeeded();

    // Simulate some recent activity for the UI
    setRecentActivity([
      { id: '1', name: 'Delta AS300 CPU', type: 'Image Upload', time: '2 mins ago' },
      { id: '2', name: 'Photoelectric Sensor', type: 'Metadata Update', time: '15 mins ago' },
      { id: '3', name: 'Power Supply 24V', type: 'New Entry', time: '1 hour ago' },
    ]);
  }, []);

  const handleSeed = async () => {
    setShowConfirm(false);
    setIsSeeding(true);
    setNotification(null);
    try {
      await SeedService.seed();
      setIsSeeded(true);
      setNotification({ type: 'success', message: 'Database seeded successfully with 25+ items!' });
    } catch (error) {
      console.error('Seeding failed:', error);
      setNotification({ type: 'error', message: 'Seeding failed. Please check console for details.' });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="vault-typography space-y-8 relative">
      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "fixed top-4 right-4 z-[110] p-4 border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-3",
              notification.type === 'success' ? "bg-green-400" : "bg-red-400"
            )}
          >
            {notification.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {notification.message}
            <button onClick={() => setNotification(null)} className="ml-4 hover:opacity-50">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-4 border-[#141414] p-8 max-w-md w-full shadow-[16px_16px_0px_0px_rgba(20,20,20,1)]"
            >
              <h3 className="text-2xl font-bold mb-4">Initialize Database?</h3>
              <p className="text-xs text-[#141414]/60 mb-8 leading-relaxed">
                This will populate the Firestore database with 25+ industrial components, sensors, and project templates. 
                This action is intended for initial setup.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={handleSeed}
                  className="flex-1 bg-[#FF6321] text-white py-3 font-mono text-[10px] uppercase tracking-widest font-bold border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all"
                >
                  Confirm Seed
                </button>
                <button 
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 bg-white text-[#141414] py-3 font-mono text-[10px] uppercase tracking-widest font-bold border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manager Header */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
          <div className="flex items-center gap-4">
            <div className="bg-[#141414] p-3 text-white">
              <Database size={24} />
            </div>
            <div>
              <h2 className="module-title text-2xl text-[#141414]">Hardware Vault Manager</h2>
              <p className="vault-label">Manage Industrial Content Database</p>
            </div>
          </div>
          
          {!isSeeded && (
            <button 
              onClick={() => setShowConfirm(true)}
              disabled={isSeeding}
              className="flex items-center gap-2 bg-[#FF6321] text-white px-6 py-2 font-mono text-[10px] uppercase tracking-widest font-bold border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:bg-[#FF6321]/90 transition-all disabled:opacity-50 active:shadow-none active:translate-x-[4px] active:translate-y-[4px]"
            >
              {isSeeding ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Database className="w-3 h-3" />}
              Seed Initial Data
            </button>
          )}
        </div>

        <div className="bg-[#f4e6e6] text-[#141414] p-4 border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
          <div className="flex items-center gap-2 mb-3">
            <History size={14} className="text-[#FF6321]" />
            <span className="vault-label text-[#141414]/60 mb-0">Live Activity</span>
          </div>
          <div className="space-y-3">
            {recentActivity.map(act => (
              <div key={act.id} className="border-l-2 border-[#FF6321] pl-3 py-1">
                <div className="vault-value text-[10px] text-[#141414] leading-tight">{act.name}</div>
                <div className="flex justify-between items-center mt-1">
                  <span className="vault-label text-[#141414]/40 text-[8px] mb-0">{act.type}</span>
                  <span className="vault-label text-[#141414]/40 text-[8px] mb-0 flex items-center gap-1">
                    <Clock size={8} /> {act.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Internal Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#141414]/10 pb-4">
        {[
          { id: 'components', label: 'Components', icon: Cpu },
          { id: 'sensors', label: 'Sensors', icon: Activity },
          { id: 'categories', label: 'Categories', icon: Tag },
          { id: 'brands', label: 'Brands', icon: CheckCircle2 },
          { id: 'projects', label: 'Projects', icon: Layers },
          { id: 'batch', label: 'Batch Images', icon: RefreshCw },
          { id: 'audit', label: 'Asset Audit', icon: BarChart3 },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as HardwareTab)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-all",
              activeTab === tab.id 
                ? "bg-[#141414] text-white font-bold" 
                : "text-[#141414]/40 hover:text-[#141414] hover:bg-[#141414]/5"
            )}
          >
            <tab.icon size={12} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Placeholder (Full implementation would have forms here) */}
      <div className="min-h-[400px]">
        {activeTab === 'components' || activeTab === 'sensors' ? (
          <HardwareList type={activeTab} />
        ) : activeTab === 'batch' ? (
          <ImageBatchProcessor />
        ) : activeTab === 'audit' ? (
          <AssetAudit />
        ) : (
          <div className="bg-white border-2 border-[#141414] p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-[#141414]/5 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="text-[#141414]/20" size={32} />
            </div>
            <div>
              <h3 className="font-serif italic text-xl text-[#141414]">CRUD Interface for {activeTab}</h3>
              <p className="font-mono text-xs text-[#141414]/60 max-w-md mx-auto mt-2">
                The full administrative interface for managing {activeTab} is being integrated. 
                Use the "Seed Initial Data" button above to populate the database for testing.
              </p>
            </div>
            <button className="flex items-center gap-2 mx-auto bg-[#141414] text-white px-6 py-3 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-[#FF6321] transition-all">
              <Plus size={14} />
              Add New {activeTab.slice(0, -1)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
