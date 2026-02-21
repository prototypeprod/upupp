import React from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';

interface LevelProgressProps {
  level: number;
  xp: number;
}

export default function LevelProgress({ level, xp }: LevelProgressProps) {
  // Calculate progress to next level
  // Level N requires N^2 * 100 XP
  // Current Level Base XP = (N-1)^2 * 100
  // Next Level XP = N^2 * 100
  
  const currentLevelBaseXp = Math.pow(level - 1, 2) * 100;
  const nextLevelXp = Math.pow(level, 2) * 100;
  const levelProgress = xp - currentLevelBaseXp;
  const levelTotalNeeded = nextLevelXp - currentLevelBaseXp;
  const percentage = Math.min(100, Math.max(0, (levelProgress / levelTotalNeeded) * 100));

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md">
            {level}
          </div>
          <div>
            <h3 className="font-bold text-lg text-black">Level {level}</h3>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Master of Habits</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-[#007AFF]">{Math.floor(xp)} XP</p>
          <p className="text-xs text-gray-400">Total Earned</p>
        </div>
      </div>

      <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#007AFF] to-[#5856D6]"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
      <div className="flex justify-between mt-2 text-xs text-gray-400 font-medium">
        <span>{Math.floor(levelProgress)} XP</span>
        <span>{Math.floor(levelTotalNeeded)} XP to Level {level + 1}</span>
      </div>
    </div>
  );
}
