import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Zap, ArrowRight } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await forgotPassword(email);
      setSubmitted(true);
      if (data.resetToken) setResetToken(data.resetToken);
      toast.success('Password reset instructions generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request reset');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6 text-white shadow-2xl">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 items-center justify-center text-white shadow-lg mb-2">
            <Zap className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold">Forgot Password</h1>
          <p className="text-xs text-slate-400">Enter your email to receive password reset instructions</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2"
            >
              <span>Send Reset Instructions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-xs text-center">
            <p className="text-emerald-400 font-semibold">
              Reset token generated for dev environment!
            </p>
            {resetToken && (
              <div className="p-3 bg-slate-800 rounded-xl font-mono text-[11px] break-all border border-slate-700">
                Token: {resetToken}
              </div>
            )}
            <Link
              to={`/reset-password?token=${resetToken}`}
              className="inline-block w-full py-3 rounded-xl bg-indigo-600 font-bold text-white text-xs"
            >
              Proceed to Reset Password
            </Link>
          </div>
        )}

        <p className="text-center text-xs text-slate-400">
          Remember password?{' '}
          <Link to="/login" className="text-indigo-400 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
