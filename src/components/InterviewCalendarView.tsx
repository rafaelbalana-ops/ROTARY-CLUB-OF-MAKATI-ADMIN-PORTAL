import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  UserCheck,
  ExternalLink,
  Send,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { MembershipApplication, InterviewSchedule } from '../types';

interface InterviewCalendarViewProps {
  applications: MembershipApplication[];
  onSelectApplicant: (app: MembershipApplication) => void;
  onSendReminder: (appId: string) => Promise<void>;
}

export const InterviewCalendarView: React.FC<InterviewCalendarViewProps> = ({
  applications,
  onSelectApplicant,
  onSendReminder,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);

  // Filter applications that have interview schedules
  const scheduledApps = applications.filter((a) => a.interview_schedule && a.interview_schedule.date);

  const handleReminderClick = async (e: React.MouseEvent, appId: string) => {
    e.stopPropagation();
    setSendingReminderId(appId);
    await onSendReminder(appId);
    setSendingReminderId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-serif-header text-amber-300 flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-amber-400" />
            <span>Interview & Orientation Calendar</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage upcoming membership interviews, venues, interviewers, and automated candidate reminders
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'list'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Agenda View ({scheduledApps.length})
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'calendar'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Calendar View
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="space-y-4">
          {scheduledApps.length > 0 ? (
            scheduledApps.map((app) => {
              const sched = app.interview_schedule!;
              return (
                <div
                  key={app.id}
                  onClick={() => onSelectApplicant(app)}
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 p-5 rounded-2xl transition-all duration-200 cursor-pointer group shadow-lg"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Left: Date & Candidate Info */}
                    <div className="flex items-start space-x-4">
                      {/* Date Box */}
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-700/10 border border-amber-500/30 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                          {new Date(sched.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-xl font-bold font-serif-header text-amber-300">
                          {new Date(sched.date).getDate()}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                            {app.first_name} {app.last_name}
                          </h3>
                          <span className="text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-full font-medium">
                            {app.classification || app.profession}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                          <div className="flex items-center space-x-1.5 text-amber-400 font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{sched.time}</span>
                          </div>

                          <div className="flex items-center space-x-1.5 text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            <span>{sched.venue}</span>
                          </div>

                          <div className="flex items-center space-x-1.5 text-slate-400">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{sched.interviewer || 'Membership Committee'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center space-x-3 self-end lg:self-center">
                      {sched.meeting_link && (
                        <a
                          href={sched.meeting_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1"
                        >
                          <span>Zoom Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      <button
                        onClick={(e) => handleReminderClick(e, app.id)}
                        disabled={sendingReminderId === app.id}
                        className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
                      >
                        <Send className="w-3 h-3" />
                        <span>{sendingReminderId === app.id ? 'Sending...' : 'Send 24h Reminder'}</span>
                      </button>
                    </div>

                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl">
              <CalendarIcon className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-200">No scheduled interviews found</h3>
              <p className="text-xs text-slate-400 mt-1">
                Approve pending applications from the Applicants tab to schedule their interviews.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Calendar Grid View */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="text-sm font-semibold text-amber-300 flex items-center justify-between">
            <span>Interview Schedule Grid</span>
            <span className="text-xs text-slate-400">{scheduledApps.length} Upcoming Interview Sessions</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {scheduledApps.map((app) => (
              <div
                key={app.id}
                onClick={() => onSelectApplicant(app)}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-amber-400/50 cursor-pointer space-y-2 transition-all"
              >
                <div className="flex items-center justify-between text-xs text-amber-400 font-bold">
                  <span>{app.interview_schedule?.date}</span>
                  <span>{app.interview_schedule?.time}</span>
                </div>
                <div className="font-bold text-sm text-slate-100">{app.first_name} {app.last_name}</div>
                <div className="text-xs text-slate-400">{app.interview_schedule?.venue}</div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
