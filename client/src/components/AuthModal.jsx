import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import { X, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AuthModal({ onClose }) {
  // Default to Sign Up (isLogin = false) so new visitors register first
  const [isLogin, setIsLogin] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const { data } = await api.post(endpoint, form);
      login(data.token, data.user);
      onClose();
    } catch (err) {
      const code = err.response?.data?.code;
      const msg = err.response?.data?.message || 'Authentication failed';
      setError(msg);
      if (code === 'USER_NOT_FOUND') setIsLogin(false);
      if (code === 'ALREADY_EXISTS') setIsLogin(true);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/google', {
        credential: credentialResponse.credential,
        mode: isLogin ? 'signin' : 'signup',
      });
      login(data.token, data.user);
      onClose();
    } catch (err) {
      const code = err.response?.data?.code;
      const msg = err.response?.data?.message || 'Google authentication failed';
      setError(msg);
      if (code === 'USER_NOT_FOUND') setIsLogin(false);
      if (code === 'ALREADY_EXISTS') setIsLogin(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-md rounded-3xl glass-gold-modal p-5 sm:p-7 my-auto"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-200/80 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-base">
                  {isLogin ? 'Sign In to VeriGear' : 'Create Your VeriGear Account'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isLogin
                    ? 'Access your verified listings and escrow vault'
                    : 'New to VeriGear? Sign up to start buying & selling'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-amber-200/40 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50/95 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Google Sign-Up / Sign-In Button */}
          <div className="flex justify-center mb-4">
            <GoogleLogin
              key={isLogin ? 'google-signin' : 'google-signup'}
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google authentication popup closed or failed.')}
              theme={theme === 'dark' ? 'filled_black' : 'outline'}
              shape="pill"
              size="large"
              text={isLogin ? 'signin_with' : 'signup_with'}
              width="340"
            />
          </div>

          <div className="relative my-4 flex items-center">
            <div className="flex-grow border-t border-amber-300/60 dark:border-amber-500/20" />
            <span className="mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              or {isLogin ? 'sign in' : 'sign up'} with email
            </span>
            <div className="flex-grow border-t border-amber-300/60 dark:border-amber-500/20" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Rahul Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="e.g., rahul.sharma@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="e.g., Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm gold-glow transition cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Verifying...' : isLogin ? 'Sign In' : 'Create Account'}
            </motion.button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-300">
            {isLogin ? 'New to VeriGear? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setError('');
                setIsLogin(!isLogin);
              }}
              className="text-amber-800 dark:text-amber-300 hover:underline font-bold cursor-pointer"
            >
              {isLogin ? 'Sign Up now' : 'Sign In here'}
            </button>
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}