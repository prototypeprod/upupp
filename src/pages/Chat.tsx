import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { sendMessage, fetchChatHistory, addMessage } from '../store/chatSlice';
import { Send, ArrowUp } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'motion/react';

export default function Chat() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { messages, loading } = useSelector((state: RootState) => state.chat);
  const { items: habits } = useSelector((state: RootState) => state.habits);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      dispatch(fetchChatHistory(user.id));
    }
  }, [user, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const userMessage = input;
    setInput('');
    
    dispatch(addMessage({
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    }));

    const context = {
      habits: habits.map(h => ({ name: h.name, completed: h.completedToday })),
      stats: { total: habits.length, completed: habits.filter(h => h.completedToday).length }
    };

    await dispatch(sendMessage({ userId: user.id, message: userMessage, context }));
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <header className="pt-14 pb-4 px-5 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-sm mb-2">
            AI
          </div>
          <h1 className="text-[15px] font-semibold text-black">Coach</h1>
          <p className="text-[11px] text-gray-400">Always here for you</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-24">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <p className="text-sm">Say hello to your new coach.</p>
          </div>
        )}
        
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          const showTail = index === messages.length - 1 || messages[index + 1]?.role !== msg.role;
          
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={clsx(
                "max-w-[75%] px-4 py-2 text-[17px] leading-snug",
                isUser 
                  ? "ml-auto bg-[#007AFF] text-white rounded-2xl rounded-tr-sm" 
                  : "mr-auto bg-[#E9E9EB] text-black rounded-2xl rounded-tl-sm"
              )}
            >
              {msg.content}
            </motion.div>
          );
        })}
        
        {loading && (
          <div className="mr-auto bg-[#E9E9EB] px-4 py-3 rounded-2xl rounded-tl-sm w-16">
            <div className="flex gap-1 justify-center">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t border-gray-100 pb-24">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="iMessage"
            className="w-full pl-4 pr-10 py-2 rounded-full border border-[#C7C7CC] focus:border-[#007AFF] outline-none bg-white text-[17px]"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className={clsx(
              "absolute right-1.5 w-7 h-7 rounded-full flex items-center justify-center transition-all",
              input.trim() ? "bg-[#007AFF] text-white" : "bg-gray-300 text-white"
            )}
          >
            <ArrowUp size={16} strokeWidth={3} />
          </button>
        </form>
      </div>
    </div>
  );
}
