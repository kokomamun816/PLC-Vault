import React from 'react';
import { Cpu, Tag, Info } from 'lucide-react';
import { HardwareComponent, Sensor } from '../../types';
import { cn } from '../../lib/utils';

interface HardwareCardProps {
  item: HardwareComponent | Sensor;
  categoryName?: string;
  brandName?: string;
  onClick: () => void;
}

export const HardwareCard: React.FC<HardwareCardProps> = ({ item, categoryName, brandName, onClick }) => {
  const isSensor = 'sensorType' in item;

  return (
    <button
      onClick={onClick}
      className="group relative bg-white border-2 border-[#141414] text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[12px_12px_0px_0px_rgba(20,20,20,0.08)] hover:bg-[#F9F9F8] p-6 flex flex-col h-full"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="bg-[#141414] text-[#E4E3E0] p-3 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)] group-hover:bg-[#FF6321] transition-all duration-300">
          <Cpu className="w-6 h-6" />
        </div>
        <div className="flex flex-col items-end">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold">
            {item.ioType}
          </span>
          <span className={cn(
            "font-mono text-[8px] uppercase tracking-tighter px-1.5 py-0.5 mt-1 border border-[#141414]/10",
            item.difficultyLevel === 'Beginner' ? "bg-green-100 text-green-800" :
            item.difficultyLevel === 'Intermediate' ? "bg-blue-100 text-blue-800" :
            "bg-purple-100 text-purple-800"
          )}>
            {item.difficultyLevel}
          </span>
        </div>
      </div>

      <div className="flex-1">
        <h3 className="font-serif italic text-xl font-semibold text-[#080202] mb-1 tracking-tight group-hover:text-[#FF6321] transition-colors">
          {item.name}
        </h3>
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 mb-3">
          {brandName} • {categoryName}
        </p>
        <p className="text-sm text-[#0c0a0a] font-mono leading-relaxed line-clamp-3 mb-4">
          {item.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t border-[#141414]/5">
        {item.tags.slice(0, 3).map((tag, idx) => (
          <span key={idx} className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-[#141414]/60 bg-[#141414]/5 px-2 py-1">
            <Tag size={8} />
            {tag}
          </span>
        ))}
        {item.tags.length > 3 && (
          <span className="font-mono text-[9px] uppercase tracking-wider text-[#141414]/40 px-2 py-1">
            +{item.tags.length - 3}
          </span>
        )}
      </div>
    </button>
  );
};
