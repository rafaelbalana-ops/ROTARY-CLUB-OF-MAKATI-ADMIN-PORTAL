import React, { useState } from 'react';
import { X, HelpCircle, Send } from 'lucide-react';
import { MembershipApplication } from '../types';

interface RequestInfoModalProps {
  applicant: MembershipApplication | null;
  onClose: () => void;
  onSubmit: (appId: string, details: string) => Promise<void>;
}

export const RequestInfoModal: React.FC<RequestInfoModalProps> = ({
  applicant,
  onClose,
  onSubmit,
}) => {
  if (!applicant) return null;

  const [details, setDetails] = useState(
    'Please provide an updated copy of your Curriculum Vitae, along with your official Rotary sponsor recommendation letter or business classification certificate.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    setIsSubmitting(true);
    await onSubmit(applicant.id, details.trim());
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 border border-blue-500/40 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-950/50 via-slate-900 to-slate-900 border-b border-blue-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-500/20 text-blue-300 rounded-xl border border-blue-500/30">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif-header text-blue-300">
                Request Additional Information
              </h3>
              <p className="text-xs text-slate-400">
                Recipient: <span className="text-slate-200 font-semibold">{applicant.first_name} {applicant.last_name}</span> ({applicant.email})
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
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Specific Information or Documents Needed
            </label>
            <textarea
              rows={5}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what documents or details the candidate needs to submit..."
              className="w-full bg-slate-950 border border-slate-700 focus:border-blue-400 rounded-lg p-3 text-sm text-slate-100 focus:outline-none"
            />
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl text-xs text-blue-300 flex items-start space-x-2">
            <Send className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Submitting this request will automatically update the record in Base44 and send an email to {applicant.email} with instructions to reply.
            </span>
          </div>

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
              disabled={isSubmitting || !details.trim()}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-slate-100 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Sending Request...' : 'Send Request Email'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
