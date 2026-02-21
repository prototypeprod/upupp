import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { createHabit, fetchHabits, updateHabit } from '../store/habitsSlice';
import { Plus, X, ChevronRight, Trash2, Edit2, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';

const COLORS = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55'];
const ICONS = ['💪', '📚', '💧', '🧘', '🏃', '🥗', '💤', '💻', '🎨', '💰'];
const DAYS = [
  { id: '0', label: 'S' },
  { id: '1', label: 'M' },
  { id: '2', label: 'T' },
  { id: '3', label: 'W' },
  { id: '4', label: 'T' },
  { id: '5', label: 'F' },
  { id: '6', label: 'S' },
];

export default function Habits() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items: habits } = useSelector((state: RootState) => state.habits);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '💪',
    color: '#007AFF',
    frequency: 'daily',
    daysOfWeek: '0,1,2,3,4,5,6',
    reminderTime: '09:00',
    motivation: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      icon: '💪',
      color: '#007AFF',
      frequency: 'daily',
      daysOfWeek: '0,1,2,3,4,5,6',
      reminderTime: '09:00',
      motivation: ''
    });
    setEditingId(null);
  };

  const handleEdit = (habit: any) => {
    setFormData({
      name: habit.name,
      description: habit.description,
      icon: habit.icon,
      color: habit.color,
      frequency: habit.frequency,
      daysOfWeek: habit.daysOfWeek || '0,1,2,3,4,5,6',
      reminderTime: habit.reminderTime,
      motivation: habit.motivation || ''
    });
    setEditingId(habit.id);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      if (editingId) {
        await dispatch(updateHabit({ id: editingId, data: formData }));
      } else {
        await dispatch(createHabit({ userId: user.id, ...formData }));
      }
      setIsModalOpen(false);
      resetForm();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this habit?')) {
      await fetch(`/api/habits/${id}`, { method: 'DELETE' });
      if (user) dispatch(fetchHabits(user.id));
    }
  };

  const toggleDay = (dayId: string) => {
    const currentDays = formData.daysOfWeek.split(',').filter(d => d);
    let newDays;
    if (currentDays.includes(dayId)) {
      newDays = currentDays.filter(d => d !== dayId);
    } else {
      newDays = [...currentDays, dayId];
    }
    setFormData({ ...formData, daysOfWeek: newDays.join(',') });
  };

  return (
    <div className="px-5 pt-14 pb-6 min-h-screen">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-black tracking-tight">My Habits</h1>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-[#007AFF] text-white w-9 h-9 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform"
        >
          <Plus size={22} strokeWidth={2.5} />
        </button>
      </header>

      <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        {habits.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            No habits configured. Tap + to add one.
          </div>
        ) : (
          habits.map((habit, index) => (
            <div 
              key={habit.id} 
              className={clsx(
                "p-4 flex items-center justify-between active:bg-gray-50 transition-colors group",
                index !== habits.length - 1 && "border-b border-gray-100"
              )}
            >
              <Link to={`/habits/${habit.id}`} className="flex items-center gap-4 flex-1">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ backgroundColor: `${habit.color}15` }}
                >
                  {habit.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-[17px] text-black">{habit.name}</h3>
                  <p className="text-[13px] text-gray-500 capitalize">
                    {habit.frequency === 'daily' ? 'Every Day' : 'Custom Schedule'} • {habit.description}
                  </p>
                </div>
              </Link>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleEdit(habit)}
                  className="p-2 text-gray-400 hover:text-[#007AFF] transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(habit.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-[#F2F2F7] w-full max-w-md rounded-t-[32px] p-6 relative h-[90vh] overflow-y-auto shadow-2xl"
            >
              {/* Drag Handle */}
              <div className="w-12 h-1.5 bg-[#C7C7CC] rounded-full mx-auto mb-6" />

              <div className="flex justify-between items-center mb-6 px-2">
                <button onClick={() => setIsModalOpen(false)} className="text-[#007AFF] text-[17px]">Cancel</button>
                <h2 className="text-[17px] font-semibold text-black">{editingId ? 'Edit Habit' : 'New Habit'}</h2>
                <button 
                  onClick={handleSubmit} 
                  className="text-[#007AFF] text-[17px] font-semibold disabled:opacity-50"
                  disabled={!formData.name}
                >
                  {editingId ? 'Save' : 'Add'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white rounded-xl overflow-hidden px-4">
                  <div className="py-3 border-b border-gray-100">
                    <input 
                      type="text" 
                      required
                      className="w-full text-[17px] outline-none placeholder:text-gray-400 bg-transparent"
                      placeholder="Name (e.g. Read Book)"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="py-3">
                    <input 
                      type="text" 
                      className="w-full text-[17px] outline-none placeholder:text-gray-400 bg-transparent"
                      placeholder="Description (optional)"
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
                  <div className="py-3 border-t border-gray-100">
                    <input 
                      type="text" 
                      className="w-full text-[17px] outline-none placeholder:text-gray-400 bg-transparent"
                      placeholder="Motivation (Why?)"
                      value={formData.motivation}
                      onChange={e => setFormData({...formData, motivation: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] text-gray-500 uppercase tracking-wide mb-2 ml-4">Frequency</label>
                  <div className="bg-white rounded-xl p-1 flex">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, frequency: 'daily', daysOfWeek: '0,1,2,3,4,5,6'})}
                      className={clsx(
                        "flex-1 py-1.5 rounded-lg text-[13px] font-medium transition-all",
                        formData.frequency === 'daily' ? "bg-white shadow-sm text-black border border-gray-200" : "text-gray-400"
                      )}
                    >
                      Every Day
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, frequency: 'weekly'})}
                      className={clsx(
                        "flex-1 py-1.5 rounded-lg text-[13px] font-medium transition-all",
                        formData.frequency === 'weekly' ? "bg-white shadow-sm text-black border border-gray-200" : "text-gray-400"
                      )}
                    >
                      Custom
                    </button>
                  </div>
                </div>

                {formData.frequency === 'weekly' && (
                  <div className="bg-white rounded-xl p-4 flex justify-between">
                    {DAYS.map(day => {
                      const isSelected = formData.daysOfWeek.split(',').includes(day.id);
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => toggleDay(day.id)}
                          className={clsx(
                            "w-9 h-9 rounded-full flex items-center justify-center text-[15px] font-medium transition-all",
                            isSelected ? "bg-[#007AFF] text-white" : "bg-gray-100 text-gray-400"
                          )}
                        >
                          {day.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div>
                  <label className="block text-[13px] text-gray-500 uppercase tracking-wide mb-2 ml-4">Icon</label>
                  <div className="bg-white rounded-xl p-4 flex gap-3 overflow-x-auto scrollbar-hide">
                    {ICONS.map(icon => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setFormData({...formData, icon})}
                        className={clsx(
                          "w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0 transition-all",
                          formData.icon === icon ? "bg-gray-100 scale-110" : "bg-transparent"
                        )}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] text-gray-500 uppercase tracking-wide mb-2 ml-4">Color</label>
                  <div className="bg-white rounded-xl p-4 flex gap-4 overflow-x-auto scrollbar-hide">
                    {COLORS.map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({...formData, color})}
                        className={clsx(
                          "w-10 h-10 rounded-full shrink-0 transition-all relative",
                          formData.color === color && "scale-110"
                        )}
                        style={{ backgroundColor: color }}
                      >
                        {formData.color === color && (
                          <div className="absolute inset-0 border-2 border-white rounded-full shadow-sm" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
