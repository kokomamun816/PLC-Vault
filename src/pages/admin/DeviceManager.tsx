import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Save, 
  Cpu, 
  Edit2, 
  X, 
  Check,
  Search,
  ExternalLink
} from 'lucide-react';
import { Device } from '../../types';
import { cn } from '../../lib/utils';
import { DeviceService } from '../../services/industrialService';

export const DeviceManager: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Device>>({});
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = DeviceService.subscribeToDevices(setDevices);
    return () => unsubscribe();
  }, []);

  const handleEdit = (device: Device) => {
    setEditingId(device.id);
    setEditForm(device);
  };

  const handleSave = async () => {
    if (editingId) {
      await DeviceService.updateDevice(editingId, editForm);
      setEditingId(null);
    } else if (isAdding) {
      await DeviceService.addDevice(editForm as Omit<Device, 'id'>);
      setIsAdding(false);
    }
    setEditForm({});
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this device?')) {
      await DeviceService.deleteDevice(id);
    }
  };

  const filteredDevices = devices.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="font-serif italic text-xl text-[#141414]">Device Library</h3>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/20" />
            <input 
              type="text" 
              placeholder="Search devices..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414] w-64"
            />
          </div>
          <button 
            onClick={() => {
              setIsAdding(true);
              setEditForm({ name: '', type: '', manufacturer: '', specifications: {} });
            }}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-wider hover:bg-[#141414]/90 transition-colors"
          >
            <Plus size={12} />
            Add Device
          </button>
        </div>
      </div>

      {(isAdding || editingId) && (
        <div className="p-6 bg-white border border-[#141414]/10 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Device Name</label>
              <input 
                type="text" 
                value={editForm.name || ''} 
                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Manufacturer</label>
              <input 
                type="text" 
                value={editForm.manufacturer || ''} 
                onChange={e => setEditForm({ ...editForm, manufacturer: e.target.value })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Type</label>
              <input 
                type="text" 
                value={editForm.type || ''} 
                onChange={e => setEditForm({ ...editForm, type: e.target.value })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button 
              onClick={() => { setEditingId(null); setIsAdding(false); }}
              className="px-4 py-2 border border-[#141414]/10 font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/90 transition-colors"
            >
              Save Device
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDevices.map(device => (
          <div key={device.id} className="bg-white border border-[#141414]/10 p-4 group hover:border-[#141414]/30 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div className="p-2 bg-[#141414]/5 rounded">
                <Cpu size={20} className="text-[#141414]/60" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(device)} className="p-1.5 text-[#141414]/40 hover:text-[#141414]">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(device.id)} className="p-1.5 text-[#141414]/40 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <h4 className="text-sm font-bold text-[#141414]">{device.name}</h4>
            <p className="text-[10px] font-mono text-[#141414]/40 uppercase tracking-widest mb-4">
              {device.manufacturer} • {device.type}
            </p>
            <div className="pt-4 border-t border-[#141414]/5 flex justify-between items-center">
              <span className="text-[9px] font-mono text-[#141414]/40">ID: {device.id.slice(0, 8)}</span>
              {device.manualUrl && (
                <a href={device.manualUrl} target="_blank" rel="noreferrer" className="text-[#141414]/60 hover:text-[#141414]">
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
