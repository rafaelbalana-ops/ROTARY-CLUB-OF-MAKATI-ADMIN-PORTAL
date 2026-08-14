import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Eye,
  Calendar,
  HelpCircle,
  XCircle,
  CheckCircle,
  Archive,
  Download,
  Mail,
  Phone,
  Briefcase,
  UserCheck,
  Trash2,
} from 'lucide-react';
import { MembershipApplication, ApplicationStatus } from '../types';

interface ApplicantTableProps {
  applications: MembershipApplication[];
  onSelectApplicant: (app: MembershipApplication) => void;
  onOpenScheduleModal: (app: MembershipApplication) => void;
  onOpenRequestInfoModal: (app: MembershipApplication) => void;
  onApprove?: (app: MembershipApplication) => void;
  onReject: (app: MembershipApplication) => void;
  onArchive: (app: MembershipApplication) => void;
  onDelete?: (app: MembershipApplication) => void;
  activeStatusFilter: string;
  setActiveStatusFilter: (status: string) => void;
}

export const ApplicantTable: React.FC<ApplicantTableProps> = ({
  applications,
  onSelectApplicant,
  onOpenScheduleModal,
  onOpenRequestInfoModal,
  onApprove,
  onReject,
  onArchive,
  onDelete,
  activeStatusFilter,
  setActiveStatusFilter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [classificationFilter, setClassificationFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

  // Extract unique classifications
  const classifications = useMemo(() => {
    const set = new Set<string>();
    applications.forEach((a) => {
      if (a.classification) set.add(a.classification);
      else if (a.profession) set.add(a.profession);
    });
    return Array.from(set);
  }, [applications]);

  // Filter & sort logic
  const filteredApplications = useMemo(() => {
    return applications
      .filter((app) => {
        // Status Filter
        if (activeStatusFilter !== 'all' && app.status !== activeStatusFilter) {
          return false;
        }

        // Classification Filter
        if (
          classificationFilter !== 'ALL' &&
          app.classification !== classificationFilter &&
          app.profession !== classificationFilter
        ) {
          return false;
        }

        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const fullName = `${app.first_name} ${app.last_name}`.toLowerCase();
          const email = (app.email || '').toLowerCase();
          const prof = (app.profession || '').toLowerCase();
          const comp = (app.company || '').toLowerCase();
          const classif = (app.classification || '').toLowerCase();
          const ref = (app.referred_by || '').toLowerCase();

          return (
            fullName.includes(q) ||
            email.includes(q) ||
            prof.includes(q) ||
            comp.includes(q) ||
            classif.includes(q) ||
            ref.includes(q)
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`);
        }
        const dateA = new Date(a.created_date || 0).getTime();
        const dateB = new Date(b.created_date || 0).getTime();
        return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
      });
  }, [applications, activeStatusFilter, classificationFilter, searchQuery, sortBy]);

  const exportToCSV = () => {
    const headers = ['First Name', 'Last Name', 'Email', 'Phone', 'Profession', 'Classification', 'Company', 'Status', 'Referred By', 'Date'];
    const rows = filteredApplications.map((a) => [
      a.first_name,
      a.last_name,
      a.email,
      a.phone,
      a.profession,
      a.classification || a.profession,
      a.company || '',
      a.status,
      a.referred_by || '',
      a.created_date || '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rotary_Makati_Applicants_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusPill = (status: ApplicationStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <CheckCircle className="w-3 h-3" />
            <span>Approved</span>
          </span>
        );
      case 'orientation_scheduled':
        return (
          <span className="inline-flex items-center space-x-1 bg-blue-500/10 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <Calendar className="w-3 h-3" />
            <span>Interview Set</span>
          </span>
        );
      case 'reviewing':
        return (
          <span className="inline-flex items-center space-x-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <HelpCircle className="w-3 h-3" />
            <span>Under Review</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center space-x-1 bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <XCircle className="w-3 h-3" />
            <span>Rejected</span>
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center space-x-1 bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <Archive className="w-3 h-3" />
            <span>Archived</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 bg-yellow-500/10 text-yellow-300 border border-yellow-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <span>Pending</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Controls Bar */}
      <div className="bg-[#141414] border border-white/5 p-4 rounded-2xl space-y-3 lg:space-y-0 lg:flex lg:items-center lg:justify-between gap-4">
        
        {/* Search Field */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search applicants by name or profession..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-white/10 focus:border-[#D4A62A]/50 rounded-full pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder:text-gray-500 transition-all"
          />
        </div>

        {/* Classification & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Classification Dropdown */}
          <div className="flex items-center space-x-1.5">
            <Filter className="w-3.5 h-3.5 text-[#D4A62A] shrink-0" />
            <select
              value={classificationFilter}
              onChange={(e) => setClassificationFilter(e.target.value)}
              className="bg-[#1A1A1A] border border-white/10 focus:border-[#D4A62A] rounded-full px-3 py-1.5 text-[11px] text-gray-300 focus:outline-none"
            >
              <option value="ALL">All Classifications ({classifications.length})</option>
              {classifications.map((c, i) => (
                <option key={i} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#1A1A1A] border border-white/10 focus:border-[#D4A62A] rounded-full px-3 py-1.5 text-[11px] text-gray-300 focus:outline-none"
            >
              <option value="newest">Newest Submissions</option>
              <option value="oldest">Oldest Submissions</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

          {/* Export CSV Button */}
          <button
            onClick={exportToCSV}
            title="Export filtered records to CSV"
            className="px-4 py-1.5 rounded-full border border-white/10 text-[10px] uppercase font-semibold text-gray-400 hover:bg-white/5 transition-colors flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#D4A62A]" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all', label: 'All Applicants' },
          { id: 'pending', label: 'Pending' },
          { id: 'reviewing', label: 'Under Review' },
          { id: 'orientation_scheduled', label: 'Scheduled' },
          { id: 'approved', label: 'Approved' },
          { id: 'rejected', label: 'Rejected' },
          { id: 'archived', label: 'Archived' },
        ].map((chip) => (
          <button
            key={chip.id}
            onClick={() => setActiveStatusFilter(chip.id)}
            className={`px-4 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-semibold transition-colors whitespace-nowrap ${
              activeStatusFilter === chip.id
                ? 'bg-[#D4A62A] text-black font-bold'
                : 'border border-white/10 text-gray-400 hover:bg-white/5'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Applications Table View */}
      <div className="bg-[#141414] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        {filteredApplications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-gray-500 bg-white/5 border-b border-white/5">
                  <th className="px-8 py-3">Applicant Name</th>
                  <th className="px-6 py-3">Classification & Company</th>
                  <th className="px-6 py-3">Contact Details</th>
                  <th className="px-6 py-3">Referred By</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-8 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredApplications.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-white/5 transition-colors group cursor-pointer"
                    onClick={() => onSelectApplicant(app)}
                  >
                    
                    {/* Name & Avatar */}
                    <td className="px-8 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-[#0A0A0A] border border-[#D4A62A]/30 flex items-center justify-center text-[#D4A62A] font-serif font-bold text-xs shrink-0">
                          {app.first_name?.[0]}{app.last_name?.[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white group-hover:text-[#D4A62A] transition-colors">
                            {app.first_name} {app.last_name}
                          </p>
                          <p className="text-[10px] text-gray-500">{app.profession}</p>
                        </div>
                      </div>
                    </td>

                    {/* Classification & Company */}
                    <td className="px-6 py-4">
                      <div className="text-xs text-gray-300 font-medium">
                        {app.classification || app.profession}
                      </div>
                      <div className="text-[10px] text-gray-500">{app.company || 'N/A'}</div>
                    </td>

                    {/* Contact Details */}
                    <td className="px-6 py-4 text-xs">
                      <div className="text-gray-300">{app.email}</div>
                      <div className="text-[10px] text-gray-500">{app.phone || 'N/A'}</div>
                    </td>

                    {/* Referred By */}
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {app.referred_by || <span className="text-gray-600 italic">Self-Nominated</span>}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      {getStatusPill(app.status)}
                    </td>

                    {/* Actions */}
                    <td className="px-8 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end space-x-1.5">
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectApplicant(app);
                          }}
                          title="View Applicant Profile & CV"
                          className="text-[10px] uppercase tracking-widest text-[#D4A62A] hover:underline font-bold px-2 py-1"
                        >
                          Review Detail
                        </button>

                        {onApprove && app.status !== 'approved' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onApprove(app);
                            }}
                            title="Direct Approve & Admit Member"
                            className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg transition-colors"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenScheduleModal(app);
                          }}
                          title="Approve & Schedule Interview"
                          className="p-1.5 bg-[#D4A62A]/10 hover:bg-[#D4A62A]/20 text-[#D4A62A] border border-[#D4A62A]/30 rounded-lg transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenRequestInfoModal(app);
                          }}
                          title="Request Information"
                          className="p-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-lg transition-colors"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onReject(app);
                          }}
                          title="Reject Application"
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>

                        {onDelete && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(app);
                            }}
                            title="Delete Application"
                            className="p-1.5 bg-red-600/10 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">No applicants match your criteria</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Try adjusting your search terms, status filter, or classification filter to locate candidate records.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
