import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Tag } from 'lucide-react';
import { HardwareComponent, Sensor } from '../../types';
import { cn } from '../../lib/utils';

interface HardwareCardProps {
  item: HardwareComponent | Sensor;
  categoryName?: string;
  brandName?: string;
}

export const HardwareCard: React.FC<HardwareCardProps> = ({ item, categoryName, brandName }) => {
  const isSensor = 'sensorType' in item;
  const showImage = item.imageUrl && item.imageStatus === 'approved';

  return (
    <Link
      to={`/hardware/${item.slug}`}
      className="group relative bg-white border-2 border-[#141414] text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[12px_12px_0px_0px_rgba(20,20,20,0.08)] hover:bg-[#F9F9F8] flex flex-col h-full overflow-hidden"
    >
      {/* Image Section */}
      <div className="aspect-video bg-[#141414]/5 border-b-2 border-[#141414] relative overflow-hidden flex items-center justify-center">
        {showImage ? (
          <img 
            src={item.imageUrl} 
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 scale-105 group-hover:scale-100"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-[#141414]/10 group-hover:text-[#FF6321]/20 transition-colors duration-500">
            <Cpu size={48} />
            <span className="font-mono text-[8px] uppercase tracking-[0.3em] mt-2">Visual Pending</span>
          </div>
        )}
        
        {/* Badge Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          <span className="bg-[#141414] text-[#E4E3E0] px-2 py-1 font-mono text-[8px] uppercase tracking-widest font-bold shadow-[2px_2px_0px_0px_rgba(20,20,20,0.2)] group-hover:bg-[#FF6321] transition-all duration-300">
            {item.ioType}
          </span>
        </div>
        
        <div className="absolute top-3 right-3">
          <span className={cn(
            "font-mono text-[8px] uppercase tracking-tighter px-1.5 py-0.5 border border-[#141414]/10 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.05)]",
            item.difficultyLevel === 'Beginner' ? "bg-green-100 text-green-800" :
            item.difficultyLevel === 'Intermediate' ? "bg-blue-100 text-blue-800" :
            "bg-purple-100 text-purple-800"
          )}>
            {item.difficultyLevel}
          </span>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-[#080202] mb-1 tracking-tight group-hover:text-[#FF6321] transition-colors">
            {item.name}
          </h3>
          <p className="inter-label text-[10px] text-[#141414]/40 mb-3">
            {brandName} • {categoryName}
          </p>
          <p className="text-sm text-[#0c0a0a] leading-relaxed line-clamp-3 mb-4">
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
      </div>
    </Link>
  );
};
