import React, { useState } from 'react';
import { Users, Search, Shield, Mail, Phone, Award, Building, Filter, Download } from 'lucide-react';
import { MembershipApplication } from '../types';

interface MembersRosterViewProps {
  approvedApplications: MembershipApplication[];
}

export const MembersRosterView: React.FC<MembersRosterViewProps> = ({ approvedApplications }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Sample official club roster combined with approved candidates
  const officialRoster = [
    {
      id: 'm-1',
      name: 'Rafael Balaña',
      classification: 'Information Technology & Software',
      role: 'Membership Committee Chair',
      email: 'rafael.balana@rotaryclubmakati.org',
      phone: '+63 917 555 0192',
      sponsor: 'Past President Juan Dela Cruz',
      joined_year: '2019',
      status: 'Active Member',
    },
    {
      id: 'm-2',
      name: 'Ronnel Dela Cruz',
      classification: 'Corporate Law & Governance',
      role: 'Club Secretary & Director',
      email: 'ronnel.delacruz@rotaryclubmakati.org',
      phone: '+63 918 444 8821',
      sponsor: 'Past President Antonio Zobel',
      joined_year: '2020',
      status: 'Active Member',
    },
    ...approvedApplications.map((app, idx) => ({
      id: `app-m-${app.id}`,
      name: `${app.first_name} ${app.last_name}`,
      classification: app.classification || app.profession,
      role: 'Inducted Rotary Member',
      email: app.email,
      phone: app.phone || 'N/A',
      sponsor: app.referred_by || 'Membership Committee',
      joined_year: '2026',
      status: 'Newly Approved Candidate',
    })),
  ];

  const filteredMembers = officialRoster.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.classification.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141414] border border-white/5 p-6 rounded-2xl shadow-2xl">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-widest font-bold text-[#D4A62A] bg-[#D4A62A]/10 px-3 py-1 rounded-full mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>District 3830 Roster</span>
          </div>
          <h2 className="text-2xl font-serif font-light text-white italic">
            Rotary Club of Makati <span className="text-[#D4A62A] not-italic font-semibold">Members Roster</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Active club members, classifications, committee roles, and newly approved membership candidates.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <div className="text-2xl font-bold font-serif text-[#D4A62A]">{officialRoster.length}</div>
            <div className="text-[10px] uppercase tracking-widest text-gray-400">Total Members</div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-[#141414] border border-white/5 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search roster by name, classification, or email..."
            className="w-full bg-[#0A0A0A] border border-white/10 rounded-full pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-[#D4A62A]"
          />
        </div>

        <div className="text-xs text-gray-400">
          Showing <span className="text-white font-bold">{filteredMembers.length}</span> members
        </div>
      </div>

      {/* Member Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="bg-[#141414] border border-white/5 hover:border-[#D4A62A]/40 rounded-2xl p-5 shadow-xl transition-all space-y-4 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-[#0A0A0A] border border-[#D4A62A]/30 flex items-center justify-center font-serif font-bold text-[#D4A62A] text-sm shrink-0">
                  {member.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-[#D4A62A] transition-colors">
                    {member.name}
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider text-[#D4A62A] font-semibold">
                    {member.role}
                  </span>
                </div>
              </div>

              <span className="text-[9px] uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                {member.status}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-gray-300 pt-2 border-t border-white/5">
              <div className="flex items-center space-x-2 text-gray-400">
                <Building className="w-3.5 h-3.5 text-[#D4A62A] shrink-0" />
                <span className="truncate">{member.classification}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-400">
                <Mail className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span className="truncate">{member.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-400">
                <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span>{member.phone}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-500">
              <span>Sponsor: {member.sponsor}</span>
              <span>Joined {member.joined_year}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
