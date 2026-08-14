import React, { useState } from 'react';
import { Mail, BookOpen, User, Phone, MapPin, Building, School } from 'lucide-react';
import { ContactMessage, BookRequest } from '../types';

interface InquiriesViewProps {
  contactMessages: ContactMessage[];
  bookRequests: BookRequest[];
}

export const InquiriesView: React.FC<InquiriesViewProps> = ({
  contactMessages,
  bookRequests,
}) => {
  const [activeTab, setActiveTab] = useState<'messages' | 'books'>('messages');

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-serif-header text-amber-300">
            Base44 Public Inquiries & Book Requests
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronized directly with Rotary Club of Makati public website database
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'messages'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Contact Messages ({contactMessages.length})
          </button>
          <button
            onClick={() => setActiveTab('books')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'books'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Book Requests ({bookRequests.length})
          </button>
        </div>
      </div>

      {activeTab === 'messages' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contactMessages.length > 0 ? (
            contactMessages.map((msg) => (
              <div key={msg.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-lg">
                <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">
                      {msg.first_name} {msg.last_name}
                    </h3>
                    <div className="text-xs text-amber-300 font-medium">{msg.email}</div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {msg.created_date ? new Date(msg.created_date).toLocaleDateString() : 'Recent'}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-1">Subject: {msg.subject}</div>
                  <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800/80 leading-relaxed italic">
                    "{msg.message}"
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl">
              <Mail className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-200">No contact messages received yet</h3>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookRequests.length > 0 ? (
            bookRequests.map((req) => (
              <div key={req.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-lg">
                <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{req.requestor_name_title}</h3>
                    <div className="text-xs text-amber-300 font-medium">{req.organization}</div>
                  </div>
                  <span className="bg-amber-500/20 text-amber-300 text-xs px-2.5 py-1 rounded-full font-bold border border-amber-500/30">
                    {req.num_books} Books Requested
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center space-x-2">
                    <School className="w-4 h-4 text-slate-500" />
                    <span>Beneficiary: <strong>{req.beneficiary_school}</strong> ({req.school_level})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-slate-500" />
                    <span>{req.email}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>{req.mobile}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-slate-500" />
                    <span>{req.address}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl">
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-200">No book requests submitted yet</h3>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
