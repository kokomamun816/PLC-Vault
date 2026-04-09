import React, { useState } from 'react';
import { useApp } from './AppContext';
import { LogIn, Shield, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const Login: React.FC = () => {
  const { login } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await login();
    } catch (err: any) {
      setError('Authentication failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-[#141414] p-8 md:p-12 shadow-[12px_12px_0px_0px_rgba(20,20,20,1)]"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#141414] text-[#E4E3E0] mb-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="font-serif italic text-4xl mb-3 text-[#141414]">PLC Vault</h1>
          <p className="text-[10px] text-[#141414]/60 uppercase tracking-[0.3em] font-mono font-bold">Secure Access Portal</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <p className="text-center text-[10px] font-mono uppercase tracking-widest text-[#141414]/60 font-bold">
              Sign in to access your study materials
            </p>
            
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center justify-center gap-2 text-red-600 font-mono text-[10px] uppercase tracking-wider"
                >
                  <AlertCircle className="w-3 h-3" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className={cn(
              "w-full flex items-center justify-center gap-3 bg-[#141414] text-[#E4E3E0] py-4 px-6 transition-all group relative overflow-hidden",
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#141414]/90 active:translate-y-1"
            )}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-[#E4E3E0]/30 border-t-[#E4E3E0] rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                <span className="font-mono uppercase tracking-widest text-xs font-bold">Sign in with Google</span>
              </>
            )}
          </button>

          <p className="text-center text-[9px] text-[#141414]/40 font-mono leading-relaxed uppercase tracking-tighter">
            Your progress is automatically saved to your account. <br />
            Access your vault from any device.
          </p>
        </div>

        <div className="mt-12 pt-8 border-t border-[#141414]/10">
          <div className="grid grid-cols-2 gap-4 text-[9px] font-mono uppercase tracking-tighter text-[#141414]/30">
            <div>Security: AES-256</div>
            <div className="text-right">Node: PLC-VLT-01</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
