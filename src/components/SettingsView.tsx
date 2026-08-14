import React, { useState } from 'react';
import { Settings, Shield, Server, Mail, Bell, Key, CheckCircle, Database } from 'lucide-react';
import { AuthUser } from '../types';

interface SettingsViewProps {
  currentUser: AuthUser | null;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ currentUser }) => {
  const [savedStatus, setSavedStatus] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedStatus('Settings saved successfully');
    setTimeout(() => setSavedStatus(null), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Settings Header */}
      <div className="bg-[#141414] border border-white/5 p-6 rounded-2xl shadow-2xl space-y-2">
        <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-widest font-bold text-[#D4A62A] bg-[#D4A62A]/10 px-3 py-1 rounded-full">
          <Settings className="w-3.5 h-3.5" />
          <span>System & Base44 Integration Configuration</span>
        </div>
        <h2 className="text-2xl font-serif font-light text-white italic">
          Admin Portal <span className="text-[#D4A62A] not-italic font-semibold">Settings</span>
        </h2>
        <p className="text-xs text-gray-400 max-w-2xl">
          Manage administrator permissions, Base44 REST API synchronization parameters, and automated email notifications.
        </p>
      </div>

      {savedStatus && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle className="w-4 h-4" />
          <span>{savedStatus}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Session Info */}
        <div className="bg-[#141414] border border-white/5 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#D4A62A] flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>Active Administrator Session</span>
          </h3>

          <div className="space-y-3 text-xs bg-[#0A0A0A] p-4 rounded-xl border border-white/5">
            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Logged In User</span>
              <span className="text-white font-semibold">{currentUser?.name || 'Rafael Balaña'}</span>
            </div>

            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Email Address</span>
              <span className="text-gray-300 font-mono">{currentUser?.email || 'rafael.balana@rotaryclubmakati.org'}</span>
            </div>

            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Assigned Role</span>
              <span className="text-[#D4A62A] font-bold uppercase tracking-wider">{currentUser?.role_display || 'Super Admin'}</span>
            </div>

            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Authentication Mode</span>
              <span className="text-emerald-400 font-semibold">Hardcoded Demonstration Session</span>
            </div>
          </div>
        </div>

        {/* Base44 API Settings */}
        <div className="lg:col-span-2 bg-[#141414] border border-white/5 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-xs uppercase tracking-widest font-bold text-[#D4A62A] flex items-center space-x-2">
            <Database className="w-4 h-4" />
            <span>Base44 REST API Settings</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-400 font-bold mb-1">Base44 API Endpoint</label>
              <input
                type="text"
                readOnly
                value="https://api.base44.rotaryclubmakati.org/v1/applications"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-gray-300 font-mono focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 font-bold mb-1">Auto-Sync Interval (Seconds)</label>
                <select className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none">
                  <option value="20">20 Seconds (Real-time)</option>
                  <option value="60">60 Seconds</option>
                  <option value="300">5 Minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-400 font-bold mb-1">Email Automation Trigger</label>
                <select className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none">
                  <option value="auto">Automatic on Status Change</option>
                  <option value="manual">Manual Approval Required</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5">
              <button
                type="submit"
                className="bg-[#D4A62A] hover:bg-amber-500 text-black px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
};
