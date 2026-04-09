import React from 'react';
import { ChevronRight, LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ToolCardProps {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  isRecent?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({ 
  name, 
  description, 
  icon: Icon, 
  onClick,
  isRecent = false
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative bg-white border-2 border-[#141414] text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[12px_12px_0px_0px_rgba(20,20,20,0.08)] hover:bg-[#F9F9F8]",
        isRecent ? "p-5" : "p-8"
      )}
    >
      <div className="flex items-start justify-between mb-6">
        <div className={cn(
          "bg-[#141414] text-[#E4E3E0] group-hover:bg-[#FF6321] transition-all duration-300 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)] group-hover:shadow-[4px_4px_0px_0px_rgba(255,99,33,0.3)]",
          isRecent ? "p-2.5" : "p-4"
        )}>
          {Icon && <Icon className={cn(isRecent ? "w-5 h-5" : "w-7 h-7")} />}
        </div>
        {!isRecent && <ChevronRight className="w-6 h-6 text-[#141414]/30 group-hover:text-[#141414] group-hover:translate-x-1 transition-all duration-300" />}
      </div>
      <h3 className={cn("font-serif italic mb-3 font-semibold text-[#080202] tracking-tight", isRecent ? "text-lg" : "text-2xl")}>{name}</h3>
      {!isRecent && (
        <p className="text-[16px] text-[#0c0a0a] font-mono font-medium leading-relaxed line-clamp-3">
          {description}
        </p>
      )}
    </button>
  );
};
