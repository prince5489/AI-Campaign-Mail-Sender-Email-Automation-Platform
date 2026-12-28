import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

let library;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!library) library = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => resolve(window.google.accounts.id);
    script.onerror = () => { library = null; reject(new Error('Google sign-in could not load.')); };
    document.head.appendChild(script);
  });
  return library;
}

export default function GoogleButton({ link = false, signup = false }) {
  const target = useRef(null);
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    async function render() {
      const { data } = await api.get('/auth/config');
      if (!data.googleClientId) throw new Error('Google is not configured.');
      const id = await loadGoogle();
      if (!active) return;
      id.initialize({
        client_id: data.googleClientId,
        auto_select: false,
        callback: async ({ credential }) => {
          if (!active) return;
          try {
            await googleLogin(credential, link);
            if (link) toast.success('Google account connected');
            else navigate('/', { replace: true });
          } catch (err) {
            toast.error(err.response?.data?.message || 'Google sign-in failed. Try again.');
          }
        }
      });
      id.renderButton(target.current, {
        theme: 'filled_black', size: 'large', shape: 'pill',
        text: signup ? 'signup_with' : 'continue_with',
        width: Math.min(360, target.current.clientWidth)
      });
    }
    render().catch(() => { if (active) setError('Google sign-in unavailable. Try email or refresh the page.'); });
    return () => { active = false; };
  }, [link, signup, navigate]);
  return <div className="w-full text-center text-xs text-slate-400">
    <div ref={target} className="flex min-h-10 justify-center" />
    {error && <p role="status">{error}</p>}
  </div>;
}
