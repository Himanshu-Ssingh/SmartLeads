import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext.tsx';
import api from '../services/api.ts';
import toast from 'react-hot-toast';
import { UserPlus, ArrowRight, Loader2, Database } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('sales');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role });
      login(data);
      navigate('/');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Registration failed. System rejection.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-6 text-[#141414]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-12 h-12 bg-[#141414] rounded-sm flex items-center justify-center font-bold text-[#E4E3E0] text-xl">SL</div>
          <div>
            <h1 className="text-2xl font-bold tracking-tighter uppercase italic leading-none">Smart Leads</h1>
            <p className="text-[10px] font-mono uppercase opacity-50 tracking-widest mt-1">Enrollment Protocol</p>
          </div>
        </div>

        <div className="bg-white border border-[#141414]/10 p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 opacity-[0.03] pointer-events-none rotate-12">
            <Database size={96} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="col-header block uppercase">Agent Full Name</label>
              <input 
                required
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#E4E3E0]/30 border border-[#141414]/10 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-[#141414] transition-all"
                placeholder="FIRST LAST"
              />
            </div>

            <div className="space-y-1">
              <label className="col-header block uppercase">Contact Email</label>
              <input 
                required
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#E4E3E0]/30 border border-[#141414]/10 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-[#141414] transition-all font-mono"
                placeholder="AGENT@NETWORK.NET"
              />
            </div>
            
            <div className="space-y-1">
              <label className="col-header block uppercase">Security Key</label>
              <input 
                required
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#E4E3E0]/30 border border-[#141414]/10 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-[#141414] transition-all font-mono"
                placeholder="********"
              />
            </div>

            <div className="space-y-1">
              <label className="col-header block uppercase">System Role</label>
              <select 
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[#E4E3E0]/30 border border-[#141414]/10 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-[#141414] transition-all font-mono appearance-none"
              >
                <option value="sales">SALES AGENT</option>
                <option value="admin">ADMINISTRATOR</option>
              </select>
            </div>

            <button 
              disabled={isSubmitting}
              type="submit" 
              className="w-full bg-[#141414] text-[#E4E3E0] py-4 text-xs font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#141414]/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  ENROLLING...
                </>
              ) : (
                <>
                  INITIALIZE ACCOUNT <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#141414]/5 flex justify-between items-center text-[10px] uppercase font-mono tracking-widest">
            <span className="opacity-50">Authorized Agent?</span>
            <Link to="/login" className="font-bold underline hover:opacity-70 transition-opacity">Return to Vault</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
