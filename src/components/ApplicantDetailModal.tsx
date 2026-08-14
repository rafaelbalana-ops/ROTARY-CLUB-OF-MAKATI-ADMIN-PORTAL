import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Briefcase,
  Building,
  Tag,
  Award,
  FileText,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  HelpCircle,
  MessageSquare,
  Send,
  ExternalLink,
  Archive,
  UserCheck,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { MembershipApplication, AdminNote } from '../types';

interface ApplicantDetailModalProps {
  applicant: MembershipApplication | null;
  onClose: () => void;
  onApprove: (app: MembershipApplication) => void;
  onOpenScheduleModal: (app: MembershipApplication) => void;
  onOpenRequestInfoModal: (app: MembershipApplication) => void;
  onReject: (app: MembershipApplication) => void;
  onArchive: (app: MembershipApplication) => void;
  onDelete?: (app: MembershipApplication) => void;
  onAddNote: (appId: string, noteText: string) => Promise<void>;
  onSendReminder: (appId: string) => Promise<void>;
}

export const ApplicantDetailModal: React.FC<ApplicantDetailModalProps> = ({
  applicant,
  onClose,
  onApprove,
  onOpenScheduleModal,
  onOpenRequestInfoModal,
  onReject,
  onArchive,
  onDelete,
  onAddNote,
  onSendReminder,
}) => {
  if (!applicant) return null;

  const [activeTab, setActiveTab] = useState<'details' | 'notes' | 'interview'>('details');
  const [newNoteText, setNewNoteText] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  const handleAddNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setIsSubmittingNote(true);
    await onAddNote(applicant.id, newNoteText.trim());
    setNewNoteText('');
    setIsSubmittingNote(false);
  };

  const handleTriggerReminder = async () => {
    setIsSendingReminder(true);
    await onSendReminder(applicant.id);
    setIsSendingReminder(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Approved</span>
          </span>
        );
      case 'orientation_scheduled':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/30">
            <Calendar className="w-3.5 h-3.5" />
            <span>Interview Scheduled</span>
          </span>
        );
      case 'reviewing':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>Under Review / Info Requested</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" />
            <span>Rejected</span>
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-700 text-slate-300 border border-slate-600">
            <Archive className="w-3.5 h-3.5" />
            <span>Archived</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500/10 text-yellow-300 border border-yellow-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        
        {/* Header Bar */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-[2px] shadow-lg">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-amber-300 font-serif-header font-bold text-xl">
                {applicant.first_name?.[0]}{applicant.last_name?.[0]}
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-xl sm:text-2xl font-bold font-serif-header text-slate-100">
                  {applicant.first_name} {applicant.last_name}
                </h2>
                {getStatusBadge(applicant.status)}
              </div>
              <p className="text-sm text-slate-400 mt-0.5 flex items-center space-x-2">
                <span>{applicant.profession}</span>
                {applicant.company && (
                  <>
                    <span>•</span>
                    <span className="text-amber-400/90">{applicant.company}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="px-6 pt-2 bg-slate-900 border-b border-slate-800 flex space-x-6">
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center space-x-2 ${
              activeTab === 'details'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Application Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center space-x-2 ${
              activeTab === 'notes'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Internal Admin Notes</span>
            {applicant.admin_notes && applicant.admin_notes.length > 0 && (
              <span className="ml-1 bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-full border border-amber-500/30">
                {applicant.admin_notes.length}
              </span>
            )}
          </button>

          {applicant.interview_schedule && (
            <button
              onClick={() => setActiveTab('interview')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center space-x-2 ${
                activeTab === 'interview'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Interview Schedule</span>
            </button>
          )}
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {activeTab === 'details' && (
            <div className="space-y-6">
              
              {/* Contact & Classification Card Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>Contact Information</span>
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2 text-slate-300">
                      <Mail className="w-4 h-4 text-slate-500" />
                      <a href={`mailto:${applicant.email}`} className="hover:text-amber-300 underline underline-offset-2">
                        {applicant.email}
                      </a>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-300">
                      <Phone className="w-4 h-4 text-slate-500" />
                      <span>{applicant.phone || 'N/A'}</span>
                    </div>
                    {applicant.address && (
                      <div className="flex items-start space-x-2 text-slate-300">
                        <MapPin className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                        <span>{applicant.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Professional Classification</span>
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-500">Classification:</span>
                      <span className="font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {applicant.classification || applicant.profession}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-500">Company / Firm:</span>
                      <span className="font-medium">{applicant.company || 'Private Practice'}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-500">Referred By:</span>
                      <span className="font-medium text-slate-200">{applicant.referred_by || 'Self-Nominated'}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Motivation Statement */}
              <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-2">
                <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>Motivation to Join Rotary Club of Makati</span>
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed italic bg-slate-900/50 p-4 rounded-lg border border-slate-800/80">
                  "{applicant.motivation}"
                </p>
              </div>

              {/* Resume / Supporting Document Viewer */}
              <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Uploaded Curriculum Vitae / Portfolio</span>
                  </h4>
                  {applicant.resume_url && (
                    <a
                      href={applicant.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-amber-300 hover:text-amber-200 flex items-center space-x-1 font-medium bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30"
                    >
                      <span>Open Document</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {applicant.resume_url ? (
                  <div className="bg-slate-900 rounded-lg p-4 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-red-500/10 text-red-400 rounded-lg border border-red-500/20">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-200">
                          {applicant.first_name}_{applicant.last_name}_CV_Profile.pdf
                        </div>
                        <div className="text-xs text-slate-500">Uploaded via Public Membership Website</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 italic p-3 bg-slate-900/40 rounded border border-slate-800/60">
                    No digital CV uploaded. Applicant provided detailed background statement above.
                  </div>
                )}
              </div>

              {/* Additional Requested Info Notice if any */}
              {applicant.requested_info_details && (
                <div className="bg-blue-950/40 border border-blue-500/30 p-4 rounded-xl space-y-1">
                  <h5 className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
                    Information Requested by Committee:
                  </h5>
                  <p className="text-xs text-blue-200">{applicant.requested_info_details}</p>
                </div>
              )}

            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-5">
              
              {/* Form to add note */}
              <form onSubmit={handleAddNoteSubmit} className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
                <label className="block text-xs font-semibold text-amber-400 uppercase tracking-wider">
                  Add Internal Committee Note
                </label>
                <textarea
                  rows={3}
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Record interview impressions, classification checks, or sponsor notes..."
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg p-3 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingNote || !newNoteText.trim()}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg font-semibold text-xs transition-all flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmittingNote ? 'Saving Note...' : 'Save Admin Note'}</span>
                  </button>
                </div>
              </form>

              {/* Note Timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Previous Admin Notes ({applicant.admin_notes?.length || 0})
                </h4>

                {applicant.admin_notes && applicant.admin_notes.length > 0 ? (
                  applicant.admin_notes.map((note) => (
                    <div key={note.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-semibold text-amber-300">{note.author}</span>
                        <span>{new Date(note.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-slate-200">{note.text}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-sm text-slate-500 bg-slate-950/30 rounded-xl border border-slate-800/50">
                    No admin notes recorded for this applicant yet.
                  </div>
                )}
              </div>

            </div>
          )}

          {activeTab === 'interview' && applicant.interview_schedule && (
            <div className="space-y-5">
              <div className="bg-gradient-to-br from-amber-950/40 via-slate-950 to-slate-900 border border-amber-500/30 p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold font-serif-header text-amber-300 flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-amber-400" />
                    <span>Scheduled Interview & Orientation</span>
                  </h3>
                  <button
                    onClick={handleTriggerReminder}
                    disabled={isSendingReminder}
                    className="bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSendingReminder ? 'Sending...' : 'Send 24h Reminder Email'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Date & Time</span>
                    <div className="text-base font-bold text-slate-100 flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span>{applicant.interview_schedule.date} at {applicant.interview_schedule.time}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Interviewer</span>
                    <div className="text-base font-bold text-slate-100 flex items-center space-x-2">
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <span>{applicant.interview_schedule.interviewer || 'Membership Committee'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs text-slate-400 uppercase font-semibold">Venue / Location</span>
                  <div className="text-sm font-medium text-slate-200 flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{applicant.interview_schedule.venue}</span>
                  </div>
                  {applicant.interview_schedule.meeting_link && (
                    <div className="pt-2">
                      <a
                        href={applicant.interview_schedule.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-amber-300 hover:underline flex items-center space-x-1"
                      >
                        <span>Join Zoom Meeting</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>

                {applicant.interview_schedule.notes && (
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Special Instructions</span>
                    <p className="text-xs text-slate-300">{applicant.interview_schedule.notes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Action Toolbar Footer */}
        <div className="p-5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onArchive(applicant)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive</span>
            </button>

            {onDelete && (
              <button
                onClick={() => onDelete(applicant)}
                className="bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Application</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            
            <button
              onClick={() => onOpenRequestInfoModal(applicant)}
              className="bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/40 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Request More Info</span>
            </button>

            <button
              onClick={() => onReject(applicant)}
              className="bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/40 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Reject</span>
            </button>

            <button
              onClick={() => onOpenScheduleModal(applicant)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg font-bold text-xs transition-all shadow-md flex items-center space-x-1.5 active:scale-95"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Approve & Schedule Interview</span>
            </button>

            <button
              onClick={() => onApprove(applicant)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold text-xs transition-all shadow-md flex items-center space-x-1.5 active:scale-95"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Approve & Admit</span>
            </button>

          </div>
        </div>

      </div>
    </div>
  );
};
