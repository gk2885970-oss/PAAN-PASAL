import { useState, FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { signIn, signUp, configured } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  if (!configured) {
    return (
      <div className="min-h-full flex items-center justify-center p-6 bg-cream-100">
        <div className="card max-w-sm w-full space-y-4">
          <h1 className="text-xl font-bold text-primary-800 text-center">PAAN PASAL</h1>
          <p className="text-sm text-red-700 leading-relaxed">
            Supabase configure nahi hai. <code className="text-xs bg-cream-200 px-1 rounded">.env</code> me
            {' '}
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('Email aur password zaroori hain');
      return;
    }
    if (password.length < 6) {
      setError('Password kam se kam 6 characters ka hona chahiye');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await signIn(email, password);
        if (res.error) setError(res.error);
      } else {
        const res = await signUp(email, password);
        if (res.error) {
          setError(res.error);
        } else {
          setInfo('Account ban gaya.');
          setMode('login');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center p-6 bg-cream-100">
      <div className="w-full max-w-sm space-y-5">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-700 text-white text-2xl font-bold mb-3">
            PP
          </div>
          <h1 className="text-2xl font-bold text-primary-800">PAAN PASAL</h1>
          <p className="text-sm text-gray-500 mt-1">
            {mode === 'login' ? 'Login karke data cloud se load hoga' : 'Naya account banao (aap ya bhai)'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary-800 mb-1.5">Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary-800 mb-1.5">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          {info && <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">{info}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Sign up'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600">
          {mode === 'login' ? (
            <>
              Account nahi hai?{' '}
              <button type="button" className="text-primary-700 font-semibold" onClick={() => { setMode('signup'); setError(''); }}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Pehle se account hai?{' '}
              <button type="button" className="text-primary-700 font-semibold" onClick={() => { setMode('login'); setError(''); }}>
                Login
              </button>
            </>
          )}
        </p>

        <p className="text-xs text-center text-gray-400 leading-relaxed">
          
        </p>
      </div>
    </div>
  );
}
