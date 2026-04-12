import React, { useState, useRef } from 'react';
import { Upload, X, Check, Loader2, Image as ImageIcon, Trash2, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ImageUploadFieldProps {
  currentImageUrl?: string;
  onUpload: (file: File, onProgress: (progress: number) => void) => Promise<void>;
  onDelete: () => Promise<void>;
  label?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  currentImageUrl,
  onUpload,
  onDelete,
  label = "Component Image"
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);

  const handleFile = async (file: File) => {
    console.log(`[ImageUploadField] File selected: ${file.name}, size: ${file.size}, type: ${file.type}`);
    
    if (!file.type.startsWith('image/')) {
      console.error('[ImageUploadField] Invalid file type:', file.type);
      setError('Invalid file type. Please upload an image.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      console.error('[ImageUploadField] File too large:', file.size);
      setError('File size too large. Max 2MB.');
      return;
    }

    setLastFile(file);
    setError(null);
    setIsUploading(true);
    setUploadProgress(0);
    
    console.log(`[ImageUploadField] Starting upload for ${file.name}...`);
    try {
      await onUpload(file, (progress) => {
        const roundedProgress = Math.round(progress);
        console.log(`[ImageUploadField] Upload progress for ${file.name}: ${roundedProgress}%`);
        setUploadProgress(roundedProgress);
      });
      
      console.log(`[ImageUploadField] Upload successful for ${file.name}`);
      setUploadProgress(100);
      // Brief delay to show 100% before resetting
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 800);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error(`[ImageUploadField] Upload failed for ${file.name}:`, errorMessage);
      setError(`Upload failed: ${errorMessage}`);
      setIsUploading(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRetry = () => {
    if (lastFile) handleFile(lastFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await onDelete();
      setShowConfirmDelete(false);
    } catch (err) {
      console.error('Delete failed:', err);
      setError('Delete failed.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <label className="vault-label mb-1">{label}</label>
        {error && (
          <span className="text-[9px] font-mono text-red-500 uppercase font-bold flex items-center gap-1">
            <AlertCircle size={10} /> {error}
          </span>
        )}
      </div>
      
      <div 
        className={cn(
          "relative group transition-all duration-200",
          isDragging && "scale-[1.02]"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {currentImageUrl ? (
          <div className="relative aspect-video bg-[#141414]/5 border-2 border-[#141414] overflow-hidden group">
            <img 
              src={currentImageUrl} 
              alt="Preview" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
            
            {/* Overlay Controls */}
            <div className={cn(
              "absolute inset-0 bg-[#141414]/60 transition-opacity flex items-center justify-center gap-4",
              showConfirmDelete ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            )}>
              {showConfirmDelete ? (
                <div className="flex flex-col items-center gap-3 p-4 bg-white border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <span className="vault-label text-[#141414] text-[10px] text-center">Delete image?</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="px-3 py-1 bg-red-600 text-white font-mono text-[9px] uppercase font-bold border border-[#141414]"
                    >
                      {isDeleting ? '...' : 'Yes'}
                    </button>
                    <button 
                      onClick={() => setShowConfirmDelete(false)}
                      className="px-3 py-1 bg-white text-[#141414] font-mono text-[9px] uppercase font-bold border border-[#141414]"
                    >
                      No
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="p-3 bg-white text-[#141414] hover:bg-[#FF6321] hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
                    title="Replace Image"
                  >
                    {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                  </button>
                  <button 
                    onClick={() => setShowConfirmDelete(true)}
                    disabled={isDeleting}
                    className="p-3 bg-white text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
                    title="Delete Image"
                  >
                    <Trash2 size={18} />
                  </button>
                </>
              )}
            </div>

            {/* Upload Progress Bar */}
            {isUploading && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                <div 
                  className="h-full bg-[#FF6321] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="relative">
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className={cn(
                "w-full aspect-video border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3",
                isDragging 
                  ? "border-[#FF6321] bg-[#FF6321]/5 text-[#FF6321]" 
                  : error 
                    ? "border-red-500 bg-red-50 text-red-500"
                    : "border-[#141414]/20 hover:border-[#141414] hover:bg-[#141414]/5 text-[#141414]/40 hover:text-[#141414]"
              )}
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 size={32} className="animate-spin text-[#FF6321]" />
                  <div className="w-32 h-1 bg-[#141414]/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#FF6321] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="vault-label">Uploading... {uploadProgress}%</span>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center gap-2">
                  <AlertCircle size={32} />
                  <span className="vault-value text-[10px]">{error}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleRetry(); }}
                    className="mt-2 px-4 py-1 bg-[#141414] text-white font-mono text-[9px] uppercase font-bold"
                  >
                    Retry Upload
                  </button>
                </div>
              ) : (
                <>
                  <div className={cn(
                    "p-4 rounded-full border-2 border-dashed transition-all",
                    isDragging ? "border-[#FF6321] bg-white" : "border-[#141414]/10"
                  )}>
                    <ImageIcon size={32} />
                  </div>
                  <div className="text-center">
                    <span className="vault-value block text-xs mb-1">Drop image here</span>
                    <span className="vault-label">or click to browse</span>
                  </div>
                </>
              )}
            </button>
          </div>
        )}
        
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
      </div>
    </div>
  );
};
