import React, { useState } from 'react';
import { Mail, CheckCircle2, Send, Eye, ShieldCheck, Clock, RefreshCw, FileText, Sparkles } from 'lucide-react';
import { EmailLog, MembershipApplication } from '../types';
import {
  generateConfirmationEmail,
  generateInterviewInvitationEmail,
  generateRequestInfoEmail,
  generateRejectionEmail,
  generateInterviewReminderEmail,
  generateApprovalEmail,
} from '../lib/emailTemplates';

interface EmailAutomationViewProps {
  emailLogs: EmailLog[];
  applications: MembershipApplication[];
  onSendTestEmail: (recipientEmail: string, templateType: string) => Promise<void>;
}

export const EmailAutomationView: React.FC<EmailAutomationViewProps> = ({
  emailLogs,
  applications,
  onSendTestEmail,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<
    'confirmation' | 'approval' | 'interview_invitation' | 'request_info' | 'rejection' | 'reminder'
  >('approval');

  const [testRecipient, setTestRecipient] = useState('rafael.balana@rotaryclubmakati.org');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [viewingLogHtml, setViewingLogHtml] = useState<EmailLog | null>(null);

  // Sample application for preview
  const sampleApp: MembershipApplication = applications[0] || {
    id: 'sample-1',
    first_name: 'Atty. Maria Victoria',
    last_name: 'Zobel-Reyes',
    email: 'm.zobelreyes@makatizobellaw.com',
    phone: '+63 917 882 1984',
    profession: 'Senior Managing Partner',
    company: 'Zobel & Reyes Legal Advocates',
    classification: 'Corporate Law',
    motivation: 'To serve the community through Rotary leadership and youth mentorship.',
    status: 'pending',
  };

  const sampleSchedule = {
    date: '2026-08-15',
    time: '15:00',
    venue: 'The Peninsula Manila - Rigodon Ballroom Executive Lounge',
    meeting_link: 'https://zoom.us/j/987654321',
    interviewer: 'Past President Juan Dela Cruz',
    notes: 'Please bring original PRC ID and 2 passport photos.',
  };

  const getPreviewData = () => {
    switch (selectedTemplate) {
      case 'approval':
        return generateApprovalEmail(sampleApp);
      case 'confirmation':
        return generateConfirmationEmail(sampleApp);
      case 'interview_invitation':
        return generateInterviewInvitationEmail(sampleApp, sampleSchedule);
      case 'request_info':
        return generateRequestInfoEmail(
          sampleApp,
          'Please submit your updated Rotary sponsor endorsement letter and PRC board certificate.'
        );
      case 'rejection':
        return generateRejectionEmail(sampleApp);
      case 'reminder':
        return generateInterviewReminderEmail(sampleApp, sampleSchedule);
    }
  };

  const preview = getPreviewData();

  const handleTestSend = async () => {
    if (!testRecipient) return;
    setIsSendingTest(true);
    await onSendTestEmail(testRecipient, selectedTemplate);
    setIsSendingTest(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-amber-500/30 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-semibold">
              Automated Workflows Active
            </span>
            <span className="text-xs text-emerald-400 flex items-center space-x-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Base44 Sync Hooked</span>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif-header text-amber-300 mt-2">
            Rotary Club Email Automation & Dispatches
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            All candidate emails are automatically generated and dispatched upon application status changes or scheduling events, using official Rotary Club of Makati visual identity.
          </p>
        </div>

        {/* Quick Test Bar */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 min-w-[280px]">
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
            Send Test Dispatch
          </span>
          <div className="flex items-center space-x-2">
            <input
              type="email"
              value={testRecipient}
              onChange={(e) => setTestRecipient(e.target.value)}
              placeholder="Enter test email address"
              className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg p-2 focus:outline-none focus:border-amber-400 flex-1"
            />
            <button
              onClick={handleTestSend}
              disabled={isSendingTest}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-2 rounded-lg font-bold text-xs shrink-0"
            >
              {isSendingTest ? 'Sending...' : 'Send Test'}
            </button>
          </div>
        </div>
      </div>

      {/* 6 Automatic Triggers Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          {
            id: 'confirmation',
            title: '1. Receipt Confirmation',
            desc: 'Sent immediately on submission (Acknowledgement)',
            trigger: 'Status: Pending',
          },
          {
            id: 'interview_invitation',
            title: '2. Interview Invitation',
            desc: 'Sent after interview scheduled with date & venue',
            trigger: 'Status: Orientation Scheduled',
          },
          {
            id: 'approval',
            title: '3. Approval & Welcome',
            desc: 'Sent upon formal admission into Rotary Club of Makati',
            trigger: 'Status: Approved',
          },
          {
            id: 'request_info',
            title: '4. Info Request',
            desc: 'Sent when committee requests extra documents',
            trigger: 'Action: Request Info',
          },
          {
            id: 'rejection',
            title: '5. Rejection Notice',
            desc: 'Respectful Rotary decision letter',
            trigger: 'Status: Rejected',
          },
          {
            id: 'reminder',
            title: '6. 24h Reminder',
            desc: 'Sent prior to scheduled interview/orientation',
            trigger: 'Time Trigger: T-24h',
          },
        ].map((t) => (
          <div
            key={t.id}
            onClick={() => setSelectedTemplate(t.id as any)}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              selectedTemplate === t.id
                ? 'bg-amber-500/15 border-amber-400 ring-2 ring-amber-400/40 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-bold text-slate-200">{t.title}</div>
            <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{t.desc}</div>
            <div className="mt-2 text-[10px] text-amber-400/90 font-mono bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 inline-block">
              {t.trigger}
            </div>
          </div>
        ))}
      </div>

      {/* Live Email Template Inspector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-slate-200">
              Live Brand Template Preview: <span className="text-amber-300">{selectedTemplate.toUpperCase()}</span>
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">Subject: {preview.subject}</span>
        </div>

        {/* HTML Rendering Frame */}
        <div className="p-6 bg-slate-950 flex justify-center">
          <div
            className="w-full max-w-3xl bg-white rounded-xl shadow-2xl overflow-hidden text-slate-900"
            dangerouslySetInnerHTML={{ __html: preview.html }}
          />
        </div>
      </div>

      {/* Sent Email Audit Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>Email Dispatch Audit Log ({emailLogs.length})</span>
            </h3>
            <p className="text-xs text-slate-400">History of all emails dispatched to candidates</p>
          </div>
        </div>

        {emailLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Recipient</th>
                  <th className="py-3 px-4">Template Type</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {emailLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-850">
                    <td className="py-3 px-4 text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      {log.recipient_name} ({log.recipient_email})
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded font-mono text-[10px]">
                        {log.template_type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{log.subject}</td>
                    <td className="py-3 px-4">
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setViewingLogHtml(log)}
                        className="text-amber-300 hover:underline font-semibold"
                      >
                        Inspect HTML
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 text-xs text-slate-500 italic">
            No dispatched email logs recorded in this session yet.
          </div>
        )}
      </div>

      {/* Viewing Sent Email Modal */}
      {viewingLogHtml && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">Dispatched Email Audit View</h3>
              <button onClick={() => setViewingLogHtml(null)} className="text-slate-400 hover:text-slate-100">
                Close
              </button>
            </div>
            <div
              className="bg-white text-slate-900 p-4 rounded-xl shadow"
              dangerouslySetInnerHTML={{ __html: viewingLogHtml.html_content || '' }}
            />
          </div>
        </div>
      )}

    </div>
  );
};
