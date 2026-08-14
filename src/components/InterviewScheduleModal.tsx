import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, UserCheck, FileText, Send } from 'lucide-react';
import { MembershipApplication, InterviewSchedule } from '../types';

interface InterviewScheduleModalProps {
  applicant: MembershipApplication | null;
  onClose: () => void;
  onSubmit: (appId: string, schedule: InterviewSchedule) => Promise<void>;
}

const VENUE_PRESETS = [
  'The Peninsula Manila - Rigodon Ballroom Lounge, Ayala Ave, Makati City',
  'Manila Polo Club - McKinley Road, Forbes Park, Makati City',
  'Rotary Club Secretariat - Ayala Tower One, Makati City',
  'Virtual Zoom Meeting Room (Link will be dispatched)',
];

const INTERVIEWER_PRESETS = [
  'Past President Juan Dela Cruz (Membership Chair)',
  'Director Maria Santos (Classification Committee)',
  'Presidential Nominee Carlos Locsin',
  'Past District Governor Roberto Sy',
];

export const InterviewScheduleModal: React.FC<InterviewScheduleModalProps> = ({
  applicant,
  onClose,
  onSubmit,
}) => {
  if (!applicant) return null;

  const defaultDate = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('15:00');
  const [venue, setVenue] = useState(VENUE_PRESETS[0]);
  const [meetingLink, setMeetingLink] = useState('');
  const [interviewer, setInterviewer] = useState(INTERVIEWER_PRESETS[0]);
  const [notes, setNotes] = useState('Please bring a copy of your CV, PRC License/Business ID, and 2 passport photos.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit(applicant.id, {
      date,
      time,
      venue,
      meeting_link: meetingLink || undefined,
      interviewer,
      notes,
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-950/50 via-slate-900 to-slate-900 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif-header text-amber-300">
                Schedule Interview & Orientation
              </h3>
              <p className="text-xs text-slate-400">
                Candidate: <span className="text-slate-200 font-semibold">{applicant.first_name} {applicant.last_name}</span> ({applicant.profession})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Interview Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Interview Time
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Venue Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Venue / Physical Location
            </label>
            <select
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none mb-2"
            >
              {VENUE_PRESETS.map((preset, idx) => (
                <option key={idx} value={preset}>
                  {preset}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Or enter custom venue location..."
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-400 rounded-lg p-2 text-xs text-slate-300"
            />
          </div>

          {/* Meeting Link (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Virtual Meeting Link (Zoom / Google Meet - Optional)
            </label>
            <input
              type="url"
              placeholder="https://zoom.us/j/1234567890"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          {/* Assigned Interviewer */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Assigned Interviewer / Panelist
            </label>
            <select
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none mb-2"
            >
              {INTERVIEWER_PRESETS.map((preset, idx) => (
                <option key={idx} value={preset}>
                  {preset}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Or specify interviewer name..."
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-amber-400 rounded-lg p-2 text-xs text-slate-300"
            />
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Preparation Instructions for Candidate
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
            />
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-xs text-amber-300 flex items-start space-x-2">
            <Send className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Saving this schedule will automatically record it in the Base44 database and dispatch an official <strong>Interview Invitation Email</strong> to {applicant.email}.
            </span>
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Saving & Sending Email...' : 'Confirm Schedule & Send Email'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
