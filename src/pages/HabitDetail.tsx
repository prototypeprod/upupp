import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Trophy, Zap, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { format, eachDayOfInterval, subDays, isSameDay, parseISO } from 'date-fns';
import clsx from 'clsx';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import confetti from 'canvas-confetti';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { toggleHabit } from '../store/habitsSlice';

export default function HabitDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [habit, setHabit] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetch(`/api/habits/${id}/stats`)
      .then(res => res.json())
      .then(data => setStats(data));
      
    // Fetch habit details (mock for now, ideally from store or API)
    // In a real app, we'd fetch the habit detail specifically
  }, [id]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setIsFinished(true);
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Auto-complete habit
      if (id) {
        dispatch(toggleHabit({ id, date: format(new Date(), 'yyyy-MM-dd') }));
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, id, dispatch]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
    setIsFinished(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Calendar generation
  const today = new Date();
  const calendarDays = eachDayOfInterval({
    start: subDays(today, 29), // Last 30 days
    end: today
  });

  if (!stats) return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <div className="bg-[#F2F2F7] min-h-screen px-5 pt-14 pb-6">
      <header className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-black active:scale-95 transition-transform"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-black">Habit Details</h1>
      </header>

      {/* Focus Timer Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm mb-6 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#007AFF] to-[#5856D6]" />
        
        <h3 className="font-semibold text-lg mb-6 text-black">Focus Session</h3>
        
        <div className="w-48 h-48 mb-6 relative">
          <CircularProgressbar
            value={timeLeft}
            maxValue={25 * 60}
            text={formatTime(timeLeft)}
            styles={buildStyles({
              textSize: '24px',
              pathColor: isFinished ? '#34C759' : '#007AFF',
              textColor: '#000',
              trailColor: '#F2F2F7',
              pathTransitionDuration: 0.5,
            })}
          />
        </div>

        <div className="flex gap-4">
          {!isFinished ? (
            <>
              <button 
                onClick={toggleTimer}
                className={clsx(
                  "w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-all",
                  isActive ? "bg-[#FF3B30]" : "bg-[#007AFF]"
                )}
              >
                {isActive ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>
              <button 
                onClick={resetTimer}
                className="w-14 h-14 rounded-full flex items-center justify-center bg-[#F2F2F7] text-gray-500 active:scale-95 transition-all"
              >
                <RotateCcw size={24} />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
              <div className="w-14 h-14 bg-[#34C759] rounded-full flex items-center justify-center text-white mb-2 shadow-lg">
                <CheckCircle2 size={32} />
              </div>
              <p className="text-[#34C759] font-bold">Session Complete!</p>
              <button onClick={resetTimer} className="text-[#007AFF] text-sm font-medium mt-2">Start New Session</button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 text-[#FF9500] mb-2">
            <Zap size={20} fill="currentColor" />
            <span className="text-[13px] font-semibold uppercase tracking-wide">Streak</span>
          </div>
          <p className="text-3xl font-bold text-black">{stats.currentStreak} <span className="text-sm font-medium text-gray-400">days</span></p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 text-[#34C759] mb-2">
            <Trophy size={20} fill="currentColor" />
            <span className="text-[13px] font-semibold uppercase tracking-wide">Total</span>
          </div>
          <p className="text-3xl font-bold text-black">{stats.totalCompletions} <span className="text-sm font-medium text-gray-400">times</span></p>
        </div>
      </div>

      {/* History Calendar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-[17px] text-black mb-4">History (Last 30 Days)</h3>
        <div className="grid grid-cols-7 gap-2">
          {['S','M','T','W','T','F','S'].map(d => (
            <div key={d} className="text-center text-xs text-gray-400 font-medium mb-2">{d}</div>
          ))}
          {calendarDays.map((day, i) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const isCompleted = stats.history.includes(dateStr);
            return (
              <div 
                key={i}
                className={clsx(
                  "aspect-square rounded-full flex items-center justify-center text-xs font-medium transition-all",
                  isCompleted ? "bg-[#007AFF] text-white" : "bg-gray-100 text-gray-400",
                  isSameDay(day, today) && "ring-2 ring-offset-2 ring-[#007AFF]"
                )}
              >
                {format(day, 'd')}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
