import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../store/authSlice';
import { AppDispatch, RootState } from '../store';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      await dispatch(loginUser(email));
      navigate('/');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-black rounded-[24px] mx-auto mb-6 flex items-center justify-center shadow-2xl">
             <span className="text-4xl">🧘</span>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight mb-2">Focus & Habits</h1>
          <p className="text-gray-500 text-[17px]">Master your day, every day.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              id="email"
              required
              className="w-full px-5 py-4 rounded-2xl bg-[#F2F2F7] text-black placeholder:text-gray-400 text-[17px] outline-none focus:ring-2 focus:ring-[#007AFF]/20 transition-all"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {error && <p className="text-[#FF3B30] text-sm text-center font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-2xl font-bold text-[17px] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:hover:scale-100"
          >
            {loading ? 'Signing in...' : 'Continue with Email'}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <div className="h-[1px] bg-gray-200 flex-1"></div>
          <span className="text-gray-400 text-sm font-medium">or</span>
          <div className="h-[1px] bg-gray-200 flex-1"></div>
        </div>

        <div className="space-y-3">
          <button className="w-full bg-white border border-gray-200 text-black py-3.5 rounded-2xl font-semibold text-[17px] hover:bg-gray-50 transition-colors flex items-center justify-center gap-3 relative">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6" alt="Google" />
            Continue with Google
          </button>
          <button className="w-full bg-black text-white py-3.5 rounded-2xl font-semibold text-[17px] hover:opacity-90 transition-opacity flex items-center justify-center gap-3">
            <img src="https://www.svgrepo.com/show/511330/apple-173.svg" className="w-6 h-6 invert" alt="Apple" />
            Continue with Apple
          </button>
          <button className="w-full bg-[#1877F2] text-white py-3.5 rounded-2xl font-semibold text-[17px] hover:opacity-90 transition-opacity flex items-center justify-center gap-3">
            <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" className="w-6 h-6 bg-white rounded-full" alt="Facebook" />
            Continue with Facebook
          </button>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-[13px] text-gray-400">
            By continuing, you agree to our <span className="text-black font-medium">Terms</span> & <span className="text-black font-medium">Privacy Policy</span>.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
