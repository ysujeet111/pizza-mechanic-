import React, { useState } from 'react';
import { Wrench } from 'lucide-react';
import API from '../api';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      if (data.user?.role !== 'ADMIN') {
        setError('This account is not an admin account.');
        return;
      }
      localStorage.setItem('adminToken', data.token);
      onLogin();
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-mechanic-card border border-white/5 rounded-2xl p-8 w-full max-w-sm backdrop-blur-md">
        <div className="flex items-center gap-3 mb-6">
          <Wrench className="w-8 h-8 text-mechanic-orange" />
          <h1 className="text-xl font-bold text-mechanic-text">Mechanic Admin</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Admin Email"
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-mechanic-text placeholder-gray-600 focus:outline-none focus:border-mechanic-orange/50"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-mechanic-text placeholder-gray-600 focus:outline-none focus:border-mechanic-orange/50"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-mechanic-orange hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
