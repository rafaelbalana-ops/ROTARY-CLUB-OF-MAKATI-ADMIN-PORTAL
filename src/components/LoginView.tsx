import React, { useState } from 'react';
import { Lock, Mail, Shield, AlertCircle, ArrowRight, CheckCircle, KeyRound, Sparkles } from 'lucide-react';
import { authenticateUser, HARDCODED_ADMINS } from '../lib/auth';
import { AuthUser } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const result = authenticateUser(email, password);
      setIsSubmitting(false);

      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMsg(result.error || 'Invalid email or password.');
      }
    }, 400); // Subtle natural response delay
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Admin@123');
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
      
      {/* Background Decorative Lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#D4A62A]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-8">
        
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex p-1 rounded-full border-2 border-[#D4A62A] bg-[#141414] shadow-xl shadow-[#D4A62A]/10 mb-2">
            <div className="w-14 h-14 rounded-full bg-[#0A0A0A] flex items-center justify-center border border-[#D4A62A]/40">
              <span className="text-[#D4A62A] font-serif font-bold text-lg">RC</span>
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-white tracking-tight">
              ROTARY CLUB OF MAKATI
            </h1>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4A62A] font-medium mt-1">
              Administrator Portal Sign In
            </p>
          </div>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            District 3830 • Authorized Membership Officers & Committee Chairs Only
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-[#141414] border border-white/10 p-8 rounded-2xl shadow-2xl space-y-6">
          
          {/* Error Message Box */}
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl flex items-start space-x-3 text-rose-400 text-xs animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-rose-300">Authentication Error</span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase tracking-widest text-gray-400 font-bold">
                Administrator Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@rotaryclubmakati.org"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#D4A62A] transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[10px] uppercase tracking-widest text-gray-400 font-bold">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#D4A62A] transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#D4A62A] hover:bg-amber-500 text-black py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#D4A62A]/20 flex items-center justify-center space-x-2 active:scale-[0.99] disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </form>

          {/* Quick Demo Credentials Switcher */}
          <div className="pt-4 border-t border-white/5 space-y-3">
            <div className="flex items-center space-x-1.5 text-[10px] font-bold text-[#D4A62A] uppercase tracking-widest">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Demo Account Quick Fill</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('rafael.balana@rotaryclubmakati.org')}
                className="p-2.5 bg-[#0A0A0A] hover:bg-white/5 border border-white/10 hover:border-[#D4A62A]/50 rounded-xl text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-white group-hover:text-[#D4A62A]">Rafael Balana</div>
                <div className="text-[9px] text-gray-400 uppercase tracking-wider">Super Admin</div>
                <div className="text-[9px] font-mono text-gray-500 mt-0.5 truncate">rafael.balana@...</div>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount('ronnel.delacruz@rotaryclubmakati.org')}
                className="p-2.5 bg-[#0A0A0A] hover:bg-white/5 border border-white/10 hover:border-[#D4A62A]/50 rounded-xl text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-white group-hover:text-[#D4A62A]">Ronnel Dela Cruz</div>
                <div className="text-[9px] text-gray-400 uppercase tracking-wider">Admin</div>
                <div className="text-[9px] font-mono text-gray-500 mt-0.5 truncate">ronnel.delacruz@...</div>
              </button>
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="text-center text-[10px] text-gray-500 uppercase tracking-widest space-y-1">
          <p>Protected System • Base44 Security Enabled</p>
          <p>Service Above Self</p>
        </div>

      </div>
    </div>
  );
};
