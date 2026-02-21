import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchHabits, toggleHabit } from '../store/habitsSlice';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { Check, Circle, Flame, Calendar, Plus, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import DailyBriefing from '../components/DailyBriefing';

export default function Home() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items: habits, loading } = useSelector((state: RootState) => state.habits);

  useEffect(() => {
    if (user) {
      dispatch(fetchHabits(user.id));
    }
  }, [user, dispatch]);

  const handleToggle = (id: string, completed: boolean) => {
    dispatch(toggleHabit({ id, date: format(new Date(), 'yyyy-MM-dd') }));
    if (!completed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55']
      });
    }
  };

  const completedCount = habits.filter(h => h.isDue && h.completedToday).length;
  const dueHabits = habits.filter(h => h.isDue);
  const progress = dueHabits.length > 0 ? (completedCount / dueHabits.length) * 100 : 0;
  const today = new Date();

  return (
    <div className="px-5 pt-14 pb-6 space-y-8 bg-[#F2F2F7] min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-end">
        <div>
          <p className="text-[#8E8E93] text-sm font-semibold uppercase tracking-wide mb-1">
            {format(today, 'EEEE, MMMM d')}
          </p>
          <h1 className="text-4xl font-bold text-black tracking-tight">Summary</h1>
        </div>
        <Link to="/profile" className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-[#E5E5EA] shadow-sm overflow-hidden">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span className="text-lg font-bold text-[#007AFF]">{user?.displayName?.charAt(0)}</span>
          )}
        </Link>
      </header>

      {/* Daily Briefing */}
      {user && <DailyBriefing userId={user.id} />}

      {/* Progress Card - Apple Fitness Style */}
      <div className="bg-black rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="flex justify-between items-start relative z-10">
          <div>
            <h2 className="text-lg font-semibold text-gray-200">Activity</h2>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-bold font-mono">{Math.round(progress)}%</span>
              <span className="text-gray-400">completed</span>
            </div>
          </div>
          <div className="bg-gray-800/50 p-2 rounded-full backdrop-blur-md">
            <Flame className="text-[#FF2D55]" size={24} fill="currentColor" />
          </div>
        </div>
        
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-sm text-gray-400 font-medium">
            <span>Progress</span>
            <span>{completedCount}/{dueHabits.length}</span>
          </div>
          <div className="h-4 bg-gray-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full rounded-full bg-gradient-to-r from-[#FF2D55] to-[#FF375F]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, type: "spring", bounce: 0 }}
            />
          </div>
        </div>
      </div>

      {/* Habits List - iOS Inset Grouped Style */}
      <div>
        <div className="flex justify-between items-center mb-3 px-1">
          <h3 className="text-xl font-bold text-black">Habits</h3>
          <Link to="/habits" className="text-[#007AFF] text-sm font-medium">Edit</Link>
        </div>

        <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : dueHabits.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 mb-4">No habits set for today.</p>
              <Link to="/habits" className="text-[#007AFF] font-medium flex items-center justify-center gap-1">
                <Plus size={18} /> Add Habit
              </Link>
            </div>
          ) : (
            dueHabits.map((habit, index) => (
              <HabitItem 
                key={habit.id} 
                habit={habit} 
                isLast={index === dueHabits.length - 1} 
                onToggle={() => handleToggle(habit.id, habit.completedToday)} 
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const HabitItem: React.FC<{ habit: any, isLast: boolean, onToggle: () => void }> = ({ habit, isLast, onToggle }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={clsx(
        "flex items-center p-4 cursor-pointer active:bg-gray-50 transition-colors select-none",
        !isLast && "border-b border-gray-100"
      )}
      onClick={onToggle}
      whileTap={{ scale: 0.98 }}
    >
      <div 
        className="w-10 h-10 rounded-full flex items-center justify-center text-xl mr-4 shrink-0"
        style={{ backgroundColor: `${habit.color}15` }}
      >
        {habit.icon}
      </div>
      
      <div className="flex-1">
        <h4 className={clsx(
          "font-semibold text-[17px] tracking-tight transition-all",
          habit.completedToday ? "text-gray-400 line-through" : "text-black"
        )}>
          {habit.name}
        </h4>
        <p className="text-[13px] text-gray-500">{habit.description}</p>
      </div>

      <div className={clsx(
        "w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300",
        habit.completedToday 
          ? "bg-[#34C759] border-[#34C759] scale-110" 
          : "border-[#C7C7CC] bg-transparent"
      )}>
        {habit.completedToday && <Check size={16} className="text-white" strokeWidth={3} />}
      </div>
    </motion.div>
  );
};
