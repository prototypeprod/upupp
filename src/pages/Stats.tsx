import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy, Zap, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

export default function Stats() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [stats, setStats] = useState({
    totalHabits: 0,
    totalCompletions: 0,
    currentStreak: 0,
    longestStreak: 0
  });

  useEffect(() => {
    if (user) {
      fetch(`/api/stats?userId=${user.id}`)
        .then(res => res.json())
        .then(data => setStats(data));
    }
  }, [user]);

  return (
    <div className="px-5 pt-14 pb-6 space-y-6">
      <h1 className="text-4xl font-bold text-black tracking-tight mb-6">Trends</h1>

      {/* Highlights */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-2 text-[#FF9500] mb-2">
            <Zap size={20} fill="currentColor" />
            <span className="text-[13px] font-semibold uppercase tracking-wide">Streak</span>
          </div>
          <p className="text-3xl font-bold text-black">{stats.currentStreak} <span className="text-sm font-medium text-gray-400">days</span></p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-2 text-[#FF2D55] mb-2">
            <Trophy size={20} fill="currentColor" />
            <span className="text-[13px] font-semibold uppercase tracking-wide">Record</span>
          </div>
          <p className="text-3xl font-bold text-black">{stats.longestStreak} <span className="text-sm font-medium text-gray-400">days</span></p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-[17px] text-black">Weekly Activity</h3>
          <span className="text-xs text-gray-400 font-medium">Last 7 Days</span>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.weeklyData || []} barSize={12}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#8E8E93', fontWeight: 500 }} 
                dy={10} 
              />
              <Tooltip 
                cursor={{ fill: '#F2F2F7', radius: 4 }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px 12px' }}
                itemStyle={{ color: '#000', fontWeight: 600, fontSize: '14px' }}
              />
              <Bar dataKey="completed" radius={[6, 6, 6, 6]}>
                {(stats.weeklyData || []).map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.completed >= 5 ? '#007AFF' : '#E5E5EA'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Premium Teaser */}
      {!user?.isPremium && (
        <div className="bg-gradient-to-br from-[#1C1C1E] to-[#2C2C2E] rounded-2xl p-6 text-white relative overflow-hidden shadow-xl">
          <div className="relative z-10">
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
              <TrendingUp size={20} className="text-white" />
            </div>
            <h3 className="font-bold text-xl mb-2">Unlock Advanced Insights</h3>
            <p className="text-gray-300 text-sm mb-6 leading-relaxed">
              Get deep analytics, export your data, and receive personalized AI recommendations.
            </p>
            <button className="w-full bg-white text-black py-3 rounded-xl font-bold text-[15px] hover:bg-gray-100 transition-colors">
              Upgrade for $2.99
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
