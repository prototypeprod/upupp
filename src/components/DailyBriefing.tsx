import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Quote } from 'lucide-react';

export default function DailyBriefing({ userId }: { userId: string }) {
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/briefing?userId=${userId}`)
      .then(res => res.json())
      .then(data => {
        setBriefing(data.text);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId]);

  if (loading) return <div className="animate-pulse h-24 bg-gray-100 rounded-2xl mb-6" />;
  if (!briefing) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-[#007AFF] to-[#5856D6] rounded-2xl p-6 text-white shadow-lg mb-8 relative overflow-hidden"
    >
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3 opacity-90">
          <Sparkles size={18} className="text-yellow-300" />
          <span className="text-xs font-bold uppercase tracking-wider">Daily Briefing</span>
        </div>
        <p className="text-[17px] font-medium leading-relaxed mb-4">
          {briefing.split('"')[0]}
        </p>
        {briefing.includes('"') && (
          <div className="flex gap-3 items-start bg-white/10 p-3 rounded-xl backdrop-blur-sm">
            <Quote size={20} className="shrink-0 opacity-60" />
            <p className="text-sm italic opacity-90">
              "{briefing.split('"')[1]}"
            </p>
          </div>
        )}
      </div>
      
      {/* Decorative Circles */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-black opacity-10 rounded-full blur-3xl" />
    </motion.div>
  );
}
