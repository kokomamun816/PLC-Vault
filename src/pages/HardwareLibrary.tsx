import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, SlidersHorizontal, Grid, List, X, Cpu } from 'lucide-react';
import { HardwareService } from '../services/hardwareService';
import { HardwareComponent, Sensor, HardwareCategory, HardwareBrand } from '../types';
import { HardwareCard } from '../components/hardware/HardwareCard';
import { HardwareDetail } from '../components/hardware/HardwareDetail';
import { cn } from '../lib/utils';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const HardwareLibrary: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [components, setComponents] = useState<HardwareComponent[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [categories, setCategories] = useState<HardwareCategory[]>([]);
  const [brands, setBrands] = useState<HardwareBrand[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<HardwareComponent | Sensor | null>(null);

  useEffect(() => {
    const unsubComponents = HardwareService.subscribeToComponents(setComponents);
    const unsubSensors = HardwareService.subscribeToSensors(setSensors);
    const unsubCategories = HardwareService.subscribeToCategories(setCategories);
    const unsubBrands = HardwareService.subscribeToBrands(setBrands);

    return () => {
      unsubComponents();
      unsubSensors();
      unsubCategories();
      unsubBrands();
    };
  }, []);

  const allHardware = useMemo(() => [...components, ...sensors], [components, sensors]);

  const filteredHardware = useMemo(() => {
    return allHardware.filter(item => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
      const matchesType = selectedType === 'all' || item.ioType === selectedType;
      const matchesDifficulty = selectedDifficulty === 'all' || item.difficultyLevel === selectedDifficulty;

      return matchesSearch && matchesCategory && matchesType && matchesDifficulty;
    });
  }, [allHardware, searchQuery, selectedCategory, selectedType, selectedDifficulty]);

  const types = useMemo(() => {
    const uniqueTypes = new Set(allHardware.map(h => h.ioType));
    return Array.from(uniqueTypes).sort();
  }, [allHardware]);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-serif italic text-5xl text-[#080202] font-bold mb-2 tracking-tight">Hardware Vault</h1>
          <div className="flex items-center gap-3">
            <p className="font-mono text-sm uppercase tracking-[0.2em] text-[#0c0a0a] font-semibold">Industrial Component & Sensor Database</p>
            {!isOnline && (
              <span className="px-2 py-0.5 bg-[#FF6321] text-white font-mono text-[8px] uppercase tracking-widest font-bold">Offline Mode</span>
            )}
          </div>
        </div>
        
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/60 group-focus-within:text-[#141414] transition-colors" />
          <input 
            type="text"
            placeholder="Search hardware..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-[#141414] font-mono text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#141414] transition-all placeholder:text-[#141414]/40"
          />
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border-2 border-[#141414] p-4 flex flex-wrap items-center gap-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
        <div className="flex items-center gap-2 text-[#141414]/40">
          <SlidersHorizontal size={14} />
          <span className="font-mono text-[10px] uppercase tracking-widest font-bold">Filters</span>
        </div>

        <div className="flex flex-wrap gap-4 flex-1">
          {/* Category Filter */}
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-transparent font-mono text-[10px] uppercase tracking-wider border-b border-[#141414]/10 focus:border-[#141414] outline-none py-1"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

          {/* Type Filter */}
          <select 
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-transparent font-mono text-[10px] uppercase tracking-wider border-b border-[#141414]/10 focus:border-[#141414] outline-none py-1"
          >
            <option value="all">All I/O Types</option>
            {types.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          {/* Difficulty Filter */}
          <select 
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="bg-transparent font-mono text-[10px] uppercase tracking-wider border-b border-[#141414]/10 focus:border-[#141414] outline-none py-1"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Results Count */}
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">
          {filteredHardware.length} Items Found
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredHardware.map((item) => (
          <HardwareCard
            key={item.id}
            item={item}
            categoryName={categories.find(c => c.id === item.categoryId)?.name}
            brandName={brands.find(b => b.id === item.brandId)?.name}
            onClick={() => setSelectedItem(item)}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredHardware.length === 0 && (
        <div className="py-32 text-center border-2 border-dashed border-[#141414]/10">
          <Cpu size={48} className="mx-auto mb-4 text-[#141414]/10" />
          <p className="font-serif italic text-2xl text-[#141414]/40">No hardware matches your criteria</p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedType('all');
              setSelectedDifficulty('all');
            }}
            className="mt-6 font-mono text-[10px] uppercase tracking-widest text-[#FF6321] hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Detail Modal */}
      <HardwareDetail
        item={selectedItem}
        category={categories.find(c => c.id === selectedItem?.categoryId)}
        brand={brands.find(b => b.id === selectedItem?.brandId)}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
};
