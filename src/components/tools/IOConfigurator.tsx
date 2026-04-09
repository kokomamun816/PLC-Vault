import React, { useState, useMemo } from 'react';
import { 
  Cpu, Plus, Trash2, Info, Search, Download, 
  Edit2, Save, X, Filter, HardDrive, List
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface IORow {
  id: string;
  address: string;
  tagName: string;
  deviceType: string;
  description: string;
  moduleSlot: number;
}

export const IOConfigurator: React.FC = () => {
  const [view, setView] = useState<'rack' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [ioRows, setIORows] = useState<IORow[]>([
    { id: '1', address: 'X0', tagName: 'START_PB', deviceType: 'Push Button', description: 'Main Start Button', moduleSlot: 1 },
    { id: '2', address: 'X1', tagName: 'STOP_PB', deviceType: 'Push Button', description: 'Main Stop Button (NC)', moduleSlot: 1 },
    { id: '3', address: 'Y0', tagName: 'MOTOR_RUN', deviceType: 'Contactor', description: 'Main Conveyor Motor', moduleSlot: 2 },
    { id: '4', address: 'X2', tagName: 'PROX_SENS_1', deviceType: 'Proximity Sensor', description: 'Part Detection Sensor', moduleSlot: 1 },
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<IORow>>({});
  const [isAdding, setIsAdding] = useState(false);

  const filteredRows = useMemo(() => {
    return ioRows.filter(row => 
      row.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.tagName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.deviceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [ioRows, searchQuery]);

  const handleAdd = () => {
    const newRow: IORow = {
      id: Date.now().toString(),
      address: 'X0',
      tagName: 'NEW_TAG',
      deviceType: 'Digital Input',
      description: 'New device description',
      moduleSlot: 1
    };
    setIORows([...ioRows, newRow]);
    setEditingId(newRow.id);
    setEditForm(newRow);
  };

  const handleEdit = (row: IORow) => {
    setEditingId(row.id);
    setEditForm(row);
  };

  const handleSave = () => {
    if (!editingId) return;
    setIORows(ioRows.map(row => row.id === editingId ? { ...row, ...editForm } as IORow : row));
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    setIORows(ioRows.filter(row => row.id !== id));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(ioRows, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'plc_io_config.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="flex flex-col h-full min-h-[600px] bg-[#E4E3E0]">
      {/* Header */}
      <div className="p-6 border-b border-[#141414] bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif italic text-3xl text-[#141414] font-bold">I/O Configurator</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">Tag Database & Hardware Mapping</p>
        </div>

        <div className="flex items-center gap-2 bg-[#141414]/5 p-1 rounded">
          <button 
            onClick={() => setView('list')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-all",
              view === 'list' ? "bg-[#141414] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "hover:bg-[#141414]/5"
            )}
          >
            <List size={14} />
            I/O List
          </button>
          <button 
            onClick={() => setView('rack')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-all",
              view === 'rack' ? "bg-[#141414] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "hover:bg-[#141414]/5"
            )}
          >
            <HardDrive size={14} />
            Rack View
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 border-b border-[#141414] bg-white/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1 min-w-[300px]">
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/60 group-focus-within:text-[#141414] transition-colors" />
            <input 
              type="text"
              placeholder="Search by address, tag, or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border-2 border-[#141414] font-mono text-xs font-bold focus:outline-none focus:ring-1 focus:ring-[#141414] placeholder:text-[#141414]/30"
            />
          </div>
          <button className="p-2 border border-[#141414] hover:bg-[#141414] hover:text-white transition-all">
            <Filter size={16} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414] hover:text-white transition-all"
          >
            <Download size={14} />
            Export
          </button>
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-[#FF6321] transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
          >
            <Plus size={14} />
            Add Tag
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {view === 'list' ? (
          <div className="bg-white border border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] overflow-hidden">
            <table className="w-full border-collapse font-mono text-xs">
              <thead>
                <tr className="bg-[#141414] text-white uppercase tracking-widest text-xs font-bold">
                  <th className="p-4 text-left border-r border-white/20">Address</th>
                  <th className="p-4 text-left border-r border-white/20">Tag Name</th>
                  <th className="p-4 text-left border-r border-white/20">Device Type</th>
                  <th className="p-4 text-left border-r border-white/20">Description</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141414]/10">
                {filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#141414]/5 transition-colors group">
                    {editingId === row.id ? (
                      <>
                        <td className="p-2 border-r border-[#141414]/10">
                          <input 
                            className="w-full p-2 border border-[#141414] focus:outline-none"
                            value={editForm.address}
                            onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                          />
                        </td>
                        <td className="p-2 border-r border-[#141414]/10">
                          <input 
                            className="w-full p-2 border border-[#141414] focus:outline-none"
                            value={editForm.tagName}
                            onChange={(e) => setEditForm({...editForm, tagName: e.target.value})}
                          />
                        </td>
                        <td className="p-2 border-r border-[#141414]/10">
                          <input 
                            className="w-full p-2 border border-[#141414] focus:outline-none"
                            value={editForm.deviceType}
                            onChange={(e) => setEditForm({...editForm, deviceType: e.target.value})}
                          />
                        </td>
                        <td className="p-2 border-r border-[#141414]/10">
                          <input 
                            className="w-full p-2 border border-[#141414] focus:outline-none"
                            value={editForm.description}
                            onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                          />
                        </td>
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={handleSave} className="p-2 text-green-600 hover:bg-green-50 rounded"><Save size={16} /></button>
                            <button onClick={() => setEditingId(null)} className="p-2 text-red-600 hover:bg-red-50 rounded"><X size={16} /></button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 border-r border-[#141414]/10 font-bold text-sm text-[#141414]">{row.address}</td>
                        <td className="p-4 border-r border-[#141414]/10 text-blue-700 uppercase font-bold text-sm">{row.tagName}</td>
                        <td className="p-4 border-r border-[#141414]/10 font-bold text-[#141414]">{row.deviceType}</td>
                        <td className="p-4 border-r border-[#141414]/10 text-[#141414]/90 font-medium text-sm">{row.description}</td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEdit(row)} className="p-2 hover:bg-[#141414]/5 rounded text-[#141414]/40 hover:text-[#141414]"><Edit2 size={14} /></button>
                            <button onClick={() => handleDelete(row.id)} className="p-2 hover:bg-red-50 rounded text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredRows.length === 0 && (
              <div className="p-20 text-center text-[#141414]/20">
                <Search size={48} className="mx-auto mb-4 opacity-10" />
                <p className="font-serif italic text-xl">No tags found matching your search</p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 max-w-4xl mx-auto">
            {[0, 1, 2, 3, 4, 5, 6].map(slot => (
              <div key={slot} className="flex items-center gap-6 p-6 bg-white border-2 border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)] hover:-translate-y-1 transition-all">
                <div className="w-16 h-16 bg-[#141414] text-[#E4E3E0] flex flex-col items-center justify-center font-mono shadow-[4px_4px_0px_0px_rgba(255,99,33,1)]">
                  <span className="text-[10px] uppercase opacity-60 font-bold">Slot</span>
                  <span className="text-2xl font-bold">{slot}</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-serif italic text-2xl font-bold text-[#141414]">
                    {slot === 0 ? 'Delta DVP-ES2 CPU' : slot === 1 ? 'DVP-16SP Digital Input' : slot === 2 ? 'DVP-16SP Digital Output' : 'Expansion Slot'}
                  </h3>
                  <p className="text-xs text-[#141414]/70 uppercase tracking-widest font-semibold">
                    {slot === 0 ? 'Main Controller' : slot < 3 ? '16-Point Extension' : 'Available for expansion'}
                  </p>
                </div>
                {slot > 0 && slot < 3 && (
                  <div className="px-4 py-2 bg-[#141414] text-white border-2 border-[#141414] font-mono text-xs font-bold shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]">
                    {ioRows.filter(r => r.moduleSlot === slot).length} Tags Mapped
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 bg-white border-t border-[#141414] flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-[#141414]/40">
        <div className="flex gap-6">
          <span>Total Tags: {ioRows.length}</span>
          <span>Inputs (X): {ioRows.filter(r => r.address.startsWith('X')).length}</span>
          <span>Outputs (Y): {ioRows.filter(r => r.address.startsWith('Y')).length}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>Config Validated</span>
        </div>
      </div>
    </div>
  );
};
