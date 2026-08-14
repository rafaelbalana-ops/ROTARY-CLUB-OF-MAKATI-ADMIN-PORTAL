import React, { useState } from 'react';
import { X, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { MembershipApplication } from '../types';

interface DeleteConfirmModalProps {
  applicant: MembershipApplication | null;
  onClose: () => void;
  onConfirm: (appId: string) => Promise<void> | void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  applicant,
  onClose,
  onConfirm,
}) => {
  if (!applicant) return null;

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(applicant.id);
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-slate-900 border border-red-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-red-950/70 via-slate-900 to-slate-900 border-b border-red-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-red-500/20 text-red-400 rounded-xl border border-red-500/40 animate-pulse">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif-header text-red-300">
                Delete Application
              </h3>
              <p className="text-xs text-slate-400">
                Permanent database removal
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          <div className="bg-red-500/10 border border-red-500/25 p-4 rounded-xl flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-slate-100">
                Are you sure you want to delete this candidate application?
              </p>
              <p className="text-slate-400 leading-relaxed">
                This will permanently remove the application for <span className="text-white font-bold">{applicant.first_name} {applicant.last_name}</span> from the Rotary Club of Makati database. This action cannot be undone.
              </p>
            </div>
          </div>

          {/* Candidate Card Preview */}
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5">
            <div className="text-xs font-bold text-slate-200">
              {applicant.first_name} {applicant.last_name}
            </div>
            <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-3">
              <span>{applicant.email}</span>
              <span>•</span>
              <span>{applicant.classification || 'Unclassified'}</span>
            </div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              Current Status: <span className="text-[#D4A62A]">{applicant.status}</span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-red-900/30 transition-all flex items-center space-x-2 active:scale-95 disabled:opacity-50"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting Record...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Yes, Delete Application</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
