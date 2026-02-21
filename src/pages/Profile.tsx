import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { logout } from '../store/authSlice';
import { User, Settings, CreditCard, Bell, Moon, LogOut, ChevronRight, Crown, Shield, HelpCircle, Award } from 'lucide-react';
import clsx from 'clsx';
import LevelProgress from '../components/LevelProgress';

export default function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const [badges, setBadges] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetch(`/api/user/${user.id}/badges`)
        .then(res => res.json())
        .then(data => setBadges(data));
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="bg-[#F2F2F7] min-h-screen pb-24">
      <div className="px-5 pt-14 pb-6">
        <h1 className="text-4xl font-bold text-black tracking-tight mb-6">Profile</h1>

        {/* Profile Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-[#007AFF] text-3xl font-bold shadow-sm border border-gray-200">
            {user?.displayName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-bold text-2xl text-black">{user?.displayName}</h2>
            <p className="text-gray-500 text-[15px]">{user?.email}</p>
          </div>
        </div>

        {/* Level Progress */}
        {user && <LevelProgress level={user.level || 1} xp={user.xp || 0} />}

        {/* Badges Section */}
        <div className="mb-8">
          <h3 className="text-[13px] font-semibold text-gray-500 uppercase tracking-wide mb-3 ml-1">Badges</h3>
          <div className="bg-white rounded-2xl p-4 shadow-sm flex gap-4 overflow-x-auto scrollbar-hide">
            {badges.length === 0 ? (
              <div className="text-center w-full py-4 text-gray-400 text-sm">
                No badges yet. Start completing habits!
              </div>
            ) : (
              badges.map(badge => (
                <div key={badge.id} className="flex flex-col items-center min-w-[80px]">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-3xl mb-2 shadow-sm border border-gray-100">
                    {badge.icon}
                  </div>
                  <span className="text-[11px] font-medium text-center leading-tight">{badge.name}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Premium Banner */}
        {!user?.isPremium && (
          <div className="bg-gradient-to-r from-[#007AFF] to-[#5856D6] rounded-2xl p-5 text-white shadow-lg mb-8 relative overflow-hidden">
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Crown size={20} fill="currentColor" className="text-yellow-300" />
                  <h3 className="font-bold text-lg">Focus Premium</h3>
                </div>
                <p className="text-blue-100 text-[13px] font-medium">Unlock all features</p>
              </div>
              <button className="bg-white text-[#007AFF] px-4 py-2 rounded-full font-bold text-[13px] shadow-sm">
                Try Free
              </button>
            </div>
          </div>
        )}

        {/* Settings Groups */}
        <div className="space-y-6">
          <div>
            <h3 className="text-[13px] font-semibold text-gray-500 uppercase tracking-wide mb-2 ml-4">Account</h3>
            <div className="bg-white rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <MenuItem icon={User} label="Personal Information" color="#007AFF" />
              <MenuItem icon={Bell} label="Notifications" color="#FF3B30" />
              <MenuItem icon={CreditCard} label="Subscription" color="#34C759" />
            </div>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-gray-500 uppercase tracking-wide mb-2 ml-4">Preferences</h3>
            <div className="bg-white rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <MenuItem icon={Moon} label="Dark Mode" color="#5856D6" />
              <MenuItem icon={Settings} label="General" color="#8E8E93" />
            </div>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-gray-500 uppercase tracking-wide mb-2 ml-4">Support</h3>
            <div className="bg-white rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <MenuItem icon={HelpCircle} label="Help & Support" color="#FF9500" />
              <MenuItem icon={Shield} label="Privacy Policy" color="#32ADE6" />
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full bg-white p-4 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] font-medium text-[#FF3B30] text-[17px] active:bg-gray-50 transition-colors"
          >
            Log Out
          </button>
        </div>

        {/* Debug Zone */}
        <div className="mt-8 pt-8">
          <p className="text-[11px] text-center text-gray-400 mb-4 uppercase tracking-wide">Developer Options</p>
          <button 
            onClick={async () => {
              const res = await fetch(`/api/user/${user?.id}/toggle-premium`, { method: 'POST' });
              if (res.ok) window.location.reload();
            }}
            className="w-full bg-gray-200 text-gray-600 p-3 rounded-xl text-[13px] font-medium hover:bg-gray-300 transition-colors"
          >
            Toggle Premium Status (Demo)
          </button>
        </div>
      </div>
    </div>
  );
}

function MenuItem({ icon: Icon, label, color }: { icon: any, label: string, color: string }) {
  return (
    <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 group">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-md flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: color }}>
          <Icon size={16} strokeWidth={2.5} />
        </div>
        <span className="font-medium text-[17px] text-black">{label}</span>
      </div>
      <ChevronRight size={18} className="text-[#C7C7CC] group-hover:text-gray-400 transition-colors" />
    </button>
  );
}
