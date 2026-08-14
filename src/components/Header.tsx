import React from 'react';
import { RefreshCw, LogOut, Users, BarChart3, Settings } from 'lucide-react';
import { AuthUser } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isRefreshing: boolean;
  onRefresh: () => void;
  pendingCount: number;
  scheduledCount: number;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isRefreshing,
  onRefresh,
  pendingCount,
  scheduledCount,
  currentUser,
  onLogout,
}) => {
  const getInitials = (name?: string) => {
    if (!name) return 'RC';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#D4A62A]/20 shadow-2xl">
      {/* Top Banner Accent */}
      <div className="h-0.5 w-full bg-gradient-to-r from-[#D4A62A]/20 via-[#D4A62A] to-[#D4A62A]/20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo and Brand Title */}
          <div className="flex items-center space-x-4">
            <div className="relative group cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-11 h-11 rounded-full border-2 border-[#D4A62A] flex items-center justify-center bg-[#141414] shadow-lg shadow-[#D4A62A]/10 transition-transform group-hover:scale-105">
                <span className="text-[#D4A62A] font-bold text-xs font-serif">RC</span>
              </div>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#D4A62A]">
                  ROTARY CLUB OF MAKATI
                </span>
                <span className="text-[10px] font-bold tracking-widest text-black bg-[#D4A62A] px-2 py-0.5 rounded-full uppercase">
                  Admin Portal
                </span>
              </div>
              <p className="text-[11px] uppercase tracking-widest text-gray-400 font-medium hidden sm:block">
                Membership Application Management & Automation • District 3830
              </p>
            </div>
          </div>

          {/* Connection Status & User Actions */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            {/* Real-time Base44 Badge */}
            <div className="hidden xl:flex items-center space-x-2 bg-[#141414] border border-[#D4A62A]/20 text-[#D4A62A] px-3.5 py-1.5 rounded-full text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-[#D4A62A] animate-pulse" />
              <span className="text-[11px] uppercase tracking-wider">Base44 Sync Active</span>
            </div>

            {/* Manual Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Synchronize with Base44 Database"
              className="flex items-center space-x-1.5 bg-[#141414] hover:bg-[#1E1E1E] text-gray-300 border border-white/10 hover:border-[#D4A62A]/40 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shadow-sm active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#D4A62A] ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline text-[11px] uppercase tracking-wider">{isRefreshing ? 'Syncing...' : 'Sync Data'}</span>
            </button>

            {/* Authenticated Admin User Profile */}
            {currentUser && (
              <div className="flex items-center space-x-3 pl-2 sm:pl-4 border-l border-white/10">
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#D4A62A] to-amber-200 p-[1px]">
                    <div className="w-full h-full rounded-full bg-[#0A0A0A] flex items-center justify-center font-bold text-[#D4A62A] text-xs font-serif">
                      {getInitials(currentUser.name)}
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#D4A62A] ring-2 ring-[#0A0A0A]" />
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold text-white">{currentUser.name}</div>
                  <div className="text-[10px] text-[#D4A62A] uppercase tracking-widest font-bold">
                    {currentUser.role_display}
                  </div>
                </div>

                {/* Log Out Button */}
                <button
                  onClick={onLogout}
                  title="Sign out of Admin Portal"
                  className="flex items-center space-x-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3 py-1.5 rounded-full text-xs font-medium transition-all ml-1 active:scale-95"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline text-[10px] uppercase font-bold tracking-wider">Log Out</span>
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto pb-3 pt-1 border-t border-white/10 no-scrollbar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'dashboard'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'applications'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Applicants</span>
            {pendingCount > 0 && (
              <span className="bg-[#D4A62A] text-black px-1.5 py-0.2 text-[10px] font-bold rounded-full">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('interviews')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'interviews'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Interviews & Calendar</span>
            {scheduledCount > 0 && (
              <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-1.5 py-0.2 text-[10px] font-bold rounded-full">
                {scheduledCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'members'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Members Roster</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'analytics'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('emails')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'emails'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Email Workflows</span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'inquiries'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Club Messages</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'settings'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-2 whitespace-nowrap uppercase tracking-tight ${
              activeTab === 'activity'
                ? 'bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 shadow-sm font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Audit Log</span>
          </button>
        </div>

      </div>
    </header>
  );
};

