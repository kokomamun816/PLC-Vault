import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Cpu, Zap, Info, Link as LinkIcon, AlertCircle, BookOpen, Layers, ExternalLink } from 'lucide-react';
import { HardwareComponent, Sensor, HardwareCategory, HardwareBrand } from '../../types';
import { cn } from '../../lib/utils';

interface HardwareDetailProps {
  item: HardwareComponent | Sensor | null;
  category?: HardwareCategory;
  brand?: HardwareBrand;
  onClose: () => void;
}

export const HardwareDetail: React.FC<HardwareDetailProps> = ({ item, category, brand, onClose }) => {
  if (!item) return null;

  const isSensor = 'sensorType' in item;
  const sensor = isSensor ? (item as Sensor) : null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#141414]/40 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-[#E4E3E0] border-2 border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="bg-[#141414] text-[#E4E3E0] p-6 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <div className="bg-[#FF6321] p-3 shadow-[4px_4px_0px_0px_rgba(255,99,33,0.3)]">
                <Cpu className="w-8 h-8" />
              </div>
              <div>
                <h2 className="module-title text-3xl text-[#E4E3E0]">{item.name}</h2>
                <p className="vault-label mb-0 text-[#E4E3E0]/60">
                  {brand?.name} • {category?.name} • {item.modelNumber}
                </p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/10 transition-colors rounded-full"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-8 space-y-12">
            {/* Image & Overview Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {/* Hero Image */}
                <div className="aspect-video bg-white border-2 border-[#141414] relative overflow-hidden flex items-center justify-center group">
                  {item.imageUrl && item.imageStatus === 'approved' ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#141414]/10">
                      <Cpu size={80} />
                      <span className="font-mono text-[10px] uppercase tracking-[0.4em] mt-4">Visual Pending</span>
                    </div>
                  )}
                </div>

                <section>
                  <h3 className="vault-label mb-4 flex items-center gap-2">
                    <Info size={14} /> Description
                  </h3>
                  <p className="text-lg text-[#0c0a0a] leading-relaxed">
                    {item.description}
                  </p>
                </section>

                <section>
                  <h3 className="vault-label mb-4 flex items-center gap-2">
                    <BookOpen size={14} /> Working Principle
                  </h3>
                  <div className="bg-white border-2 border-[#141414] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
                    <p className="text-[#0c0a0a] font-mono text-sm leading-relaxed">
                      {item.workingPrinciple}
                    </p>
                  </div>
                </section>
              </div>

              <div className="space-y-6">
                <div className="bg-[#141414] text-[#E4E3E0] p-6 space-y-4">
                  <h4 className="vault-label text-white/60 border-b border-white/10 pb-2 mb-0">Technical Specs</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="vault-label mb-0 text-white/40">I/O Type</span>
                      <span className="vault-value text-white">{item.ioType}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="vault-label mb-0 text-white/40">Delta Address</span>
                      <span className="vault-value text-white">{item.deltaAddressingPrefix || 'N/A'}</span>
                    </div>
                    {sensor && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-[10px] text-white/40">Output Logic</span>
                          <span className="font-mono text-xs font-bold">{sensor.outputLogic}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-[10px] text-white/40">Sensor Type</span>
                          <span className="font-mono text-xs font-bold">{sensor.sensorType}</span>
                        </div>
                        {sensor.sensingRange && (
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-[10px] text-white/40">Range</span>
                            <span className="font-mono text-xs font-bold">{sensor.sensingRange}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-white border-2 border-[#141414] p-6">
                  <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold text-[#141414]/40 mb-4">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag, idx) => (
                      <span key={idx} className="font-mono text-[9px] uppercase tracking-wider text-[#141414] bg-[#141414]/5 px-2 py-1 border border-[#141414]/10">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Use Cases & Connection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section className="bg-white border-2 border-[#141414] p-8">
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#141414]/40 font-bold mb-6">
                  <Layers size={14} /> Industrial Use Cases
                </h3>
                <ul className="space-y-4">
                  {item.useCases.map((useCase, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm font-mono text-[#0c0a0a]">
                      <div className="w-1.5 h-1.5 bg-[#FF6321] mt-1.5 flex-shrink-0" />
                      {useCase}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-[#FF6321]/5 border-2 border-[#FF6321]/20 p-8">
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF6321] font-bold mb-6">
                  <Zap size={14} /> PLC Connection Idea
                </h3>
                <div className="space-y-6">
                  <div className="bg-white p-6 border border-[#FF6321]/20">
                    <p className="text-sm font-mono text-[#0c0a0a] leading-relaxed italic">
                      "{item.plcConnectionIdea}"
                    </p>
                  </div>
                  <div className="space-y-4">
                    <h4 className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold">
                      <AlertCircle size={12} /> Wiring Notes
                    </h4>
                    <p className="text-xs font-mono text-[#141414]/60 leading-relaxed">
                      {item.wiringNotes}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-white border-t-2 border-[#141414] p-4 flex justify-between items-center">
            <span className="font-mono text-[10px] text-[#141414]/40">
              Last Updated: {new Date(item.updatedAt).toLocaleDateString()}
            </span>
            <div className="flex gap-6">
              <Link 
                to={`/hardware/${item.slug}`}
                onClick={onClose}
                className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#FF6321] hover:underline font-bold"
              >
                <ExternalLink size={12} /> View Full Page
              </Link>
              <button className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#141414] hover:text-[#FF6321] transition-colors">
                <LinkIcon size={12} /> Copy Reference
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
