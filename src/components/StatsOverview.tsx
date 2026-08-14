import React from 'react';
import { Users, Clock, CheckCircle, Calendar, XCircle, ArrowUpRight } from 'lucide-react';
import { DashboardStats } from '../types';

interface StatsOverviewProps {
  stats: DashboardStats;
  activeFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  stats,
  activeFilter,
  onSelectFilter,
}) => {
  const cards = [
    {
      id: 'all',
      title: 'Total Applications',
      value: stats.total,
      subtext: 'Real-time from Base44',
      icon: Users,
      valueColor: 'text-[#D4A62A]',
      iconBg: 'bg-[#D4A62A]/10 text-[#D4A62A]',
    },
    {
      id: 'pending',
      title: 'Pending Review',
      value: stats.pending,
      subtext: 'Awaiting initial evaluation',
      icon: Clock,
      valueColor: 'text-white',
      iconBg: 'bg-amber-500/10 text-amber-400',
      badge: stats.pending > 0 ? `${stats.pending} Action Required` : null,
    },
    {
      id: 'approved',
      title: 'Approved Candidate',
      value: stats.approved,
      subtext: 'Passed committee evaluation',
      icon: CheckCircle,
      valueColor: 'text-white',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
    },
    {
      id: 'orientation_scheduled',
      title: 'Scheduled Interviews',
      value: stats.scheduled_interviews,
      subtext: 'Orientation & interview set',
      icon: Calendar,
      valueColor: 'text-white',
      iconBg: 'bg-blue-500/10 text-blue-400',
    },
    {
      id: 'rejected',
      title: 'Rejected Applications',
      value: stats.rejected,
      subtext: 'Declined or inactive',
      icon: XCircle,
      valueColor: 'text-gray-400',
      iconBg: 'bg-rose-500/10 text-rose-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.id;

        return (
          <div
            key={card.id}
            onClick={() => onSelectFilter(card.id)}
            className={`relative group cursor-pointer p-6 rounded-2xl border transition-all duration-300 bg-[#141414] shadow-2xl relative overflow-hidden ${
              isSelected
                ? `border-[#D4A62A] ring-1 ring-[#D4A62A] shadow-lg shadow-[#D4A62A]/10 scale-[1.02]`
                : `border-white/5 hover:border-[#D4A62A]/40 hover:scale-[1.01]`
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
                {card.title}
              </span>
              <div className={`p-2 rounded-lg ${card.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className={`text-4xl font-serif font-semibold tracking-tight ${card.valueColor}`}>
                {card.value}
              </span>
              <ArrowUpRight className="w-4 h-4 text-gray-500 group-hover:text-[#D4A62A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[11px] text-gray-500 font-medium">
                {card.subtext}
              </span>
              {card.badge && (
                <span className="text-[9px] uppercase tracking-widest bg-[#D4A62A]/10 text-[#D4A62A] border border-[#D4A62A]/30 px-2 py-0.5 rounded-full font-bold">
                  {card.badge}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
