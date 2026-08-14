import React from 'react';
import { BarChart3, TrendingUp, Users, CheckCircle2, Clock, ShieldAlert, Award } from 'lucide-react';
import { MembershipApplication, DashboardStats } from '../types';

interface AnalyticsViewProps {
  applications: MembershipApplication[];
  stats: DashboardStats;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ applications, stats }) => {
  const approvalRate = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;
  const pendingRate = stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0;

  // Breakdown by classification
  const classificationCounts: Record<string, number> = {};
  applications.forEach((app) => {
    const cls = app.classification || app.profession || 'Unspecified';
    classificationCounts[cls] = (classificationCounts[cls] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      
      {/* Analytics Header */}
      <div className="bg-[#141414] border border-white/5 p-6 rounded-2xl shadow-2xl space-y-2">
        <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-widest font-bold text-[#D4A62A] bg-[#D4A62A]/10 px-3 py-1 rounded-full">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Membership Funnel & Growth Analytics</span>
        </div>
        <h2 className="text-2xl font-serif font-light text-white italic">
          Rotary Club of Makati <span className="text-[#D4A62A] not-italic font-semibold">Analytics Overview</span>
        </h2>
        <p className="text-xs text-gray-400 max-w-2xl">
          Real-time metrics on candidate conversion rates, classification balance across District 3830, and application velocity in Base44.
        </p>
      </div>

      {/* KPI Highlight Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#141414] border border-white/5 p-5 rounded-2xl space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Approval Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold font-serif text-emerald-400">{approvalRate}%</div>
          <p className="text-[10px] text-gray-500">Candidates passed to induction</p>
        </div>

        <div className="bg-[#141414] border border-white/5 p-5 rounded-2xl space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Pending Evaluation</span>
            <Clock className="w-4 h-4 text-[#D4A62A]" />
          </div>
          <div className="text-3xl font-bold font-serif text-[#D4A62A]">{pendingRate}%</div>
          <p className="text-[10px] text-gray-500">{stats.pending} applicants awaiting review</p>
        </div>

        <div className="bg-[#141414] border border-white/5 p-5 rounded-2xl space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Scheduled Orientation</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-bold font-serif text-blue-400">{stats.scheduled_interviews}</div>
          <p className="text-[10px] text-gray-500">Interviews set with Past Presidents</p>
        </div>

        <div className="bg-[#141414] border border-white/5 p-5 rounded-2xl space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Active Submissions</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-bold font-serif text-white">{stats.total}</div>
          <p className="text-[10px] text-gray-500">Total pipeline records in Base44</p>
        </div>

      </div>

      {/* Classifications Distribution */}
      <div className="bg-[#141414] border border-white/5 p-6 rounded-2xl shadow-2xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
          <Award className="w-4 h-4 text-[#D4A62A]" />
          <span>Professional Classifications Balance</span>
        </h3>

        <div className="space-y-3">
          {Object.entries(classificationCounts).map(([cls, count]) => {
            const percentage = Math.round((count / Math.max(stats.total, 1)) * 100);
            return (
              <div key={cls} className="space-y-1">
                <div className="flex justify-between text-xs text-gray-300">
                  <span className="font-medium">{cls}</span>
                  <span className="text-[#D4A62A] font-bold">{count} ({percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-[#0A0A0A] rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-[#D4A62A] rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(percentage, 5)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
