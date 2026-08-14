import React from 'react';
import { ShieldAlert, UserCheck, Calendar, Mail, MessageSquare, Clock } from 'lucide-react';
import { ActivityLog } from '../types';

interface RecentActivityFeedProps {
  activityLogs: ActivityLog[];
}

export const RecentActivityFeed: React.FC<RecentActivityFeedProps> = ({ activityLogs }) => {
  const getIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'interview_scheduled':
        return <Calendar className="w-4 h-4 text-[#D4A62A]" />;
      case 'email_sent':
        return <Mail className="w-4 h-4 text-blue-400" />;
      case 'note_added':
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      default:
        return <UserCheck className="w-4 h-4 text-[#D4A62A]" />;
    }
  };

  return (
    <div className="bg-[#141414] border border-white/5 rounded-2xl p-6 space-y-4 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h3 className="text-sm font-serif font-semibold text-[#D4A62A] uppercase tracking-wider flex items-center space-x-2">
          <Clock className="w-4 h-4 text-[#D4A62A]" />
          <span>Real-time Audit Trail & Activity Feed</span>
        </h3>
        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Live Base44</span>
      </div>

      <div className="space-y-3">
        {activityLogs.map((log) => (
          <div key={log.id} className="bg-[#0A0A0A] p-4 rounded-xl border border-white/5 flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-[#141414] border border-white/10 shrink-0 mt-0.5">
              {getIcon(log.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">{log.action}</span>
                <span className="text-gray-500 font-mono text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{log.details}</p>
              <div className="mt-1 text-[10px] text-[#D4A62A] font-medium">By {log.actor}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
