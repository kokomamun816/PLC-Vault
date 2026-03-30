import React from 'react';
import { useApp } from './AppContext';
import { LogIn } from 'lucide-react';
import { motion } from 'motion/react';

const Login: React.FC = () => {
  const { login } = useApp();

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-[#141414] p-12 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]"
      >
        <div className="text-center mb-12">
          <h1 className="font-serif italic text-4xl mb-4 text-[#141414]">PLC Study Vault</h1>
          <p className="text-sm text-[#141414]/60 uppercase tracking-widest font-mono">Secure Academic Repository</p>
        </div>

        <div className="space-y-8">
          <p className="text-center text-[#141414]/80 leading-relaxed">
            Access your study materials, projects, and notes in a unified, secure environment.
          </p>

          <button
            onClick={login}
            className="w-full flex items-center justify-center gap-3 bg-[#141414] text-[#E4E3E0] py-4 px-6 hover:bg-[#141414]/90 transition-all group"
          >
            <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <span className="font-mono uppercase tracking-wider text-sm">Sign in with Google</span>
          </button>

          <div className="pt-8 border-t border-[#141414]/10">
            <div className="grid grid-cols-2 gap-4 text-[10px] font-mono uppercase tracking-tighter text-[#141414]/40">
              <div>System Version: 2.4.0</div>
              <div className="text-right">Status: Operational</div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
