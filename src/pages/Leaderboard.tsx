import React, { useEffect, useState } from 'react';
import { Medal, Trophy, Crown, User } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'motion/react';

interface LeaderboardUser {
  id: string;
  displayName: string;
  xp: number;
  level: number;
  photoURL?: string;
}

export default function Leaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading leaderboard...</div>;

  return (
    <div className="px-5 pt-14 pb-6 min-h-screen bg-[#F2F2F7]">
      <h1 className="text-4xl font-bold text-black tracking-tight mb-6">Leaderboard</h1>

      {/* Top 3 Podium */}
      <div className="flex justify-center items-end gap-4 mb-8 h-48">
        {users[1] && <PodiumUser user={users[1]} rank={2} color="bg-gray-300" height="h-32" />}
        {users[0] && <PodiumUser user={users[0]} rank={1} color="bg-yellow-400" height="h-40" />}
        {users[2] && <PodiumUser user={users[2]} rank={3} color="bg-orange-300" height="h-24" />}
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        {users.slice(3).map((user, index) => (
          <div 
            key={user.id} 
            className={clsx(
              "flex items-center p-4 border-b border-gray-100 last:border-0",
              index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
            )}
          >
            <span className="w-8 text-center font-bold text-gray-400 text-lg">{index + 4}</span>
            <div className="w-10 h-10 rounded-full bg-gray-200 mx-4 overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500 font-bold">
                  {user.displayName.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-black">{user.displayName}</h3>
              <p className="text-xs text-gray-500">Level {user.level}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-[#007AFF]">{user.xp} XP</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PodiumUser({ user, rank, color, height }: { user: LeaderboardUser, rank: number, color: string, height: string }) {
  return (
    <motion.div 
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: rank * 0.1 }}
      className="flex flex-col items-center"
    >
      <div className="relative mb-2">
        <div className="w-16 h-16 rounded-full border-4 border-white shadow-md overflow-hidden bg-gray-200">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl font-bold text-gray-500">
              {user.displayName.charAt(0)}
            </div>
          )}
        </div>
        <div className="absolute -top-2 -right-2 bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white">
          {rank}
        </div>
        {rank === 1 && (
          <Crown size={24} className="absolute -top-8 left-1/2 -translate-x-1/2 text-yellow-500 fill-yellow-500" />
        )}
      </div>
      <div className={clsx("w-24 rounded-t-xl flex flex-col items-center justify-end pb-2 shadow-sm", color, height)}>
        <p className="font-bold text-white text-sm truncate w-full text-center px-1">{user.displayName}</p>
        <p className="text-white/80 text-xs font-medium">{user.xp} XP</p>
      </div>
    </motion.div>
  );
}
