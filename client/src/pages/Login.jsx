import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login({ email, password });
      toast.success(`Welcome back, ${user.name}`);
      navigate(['admin', 'dispatcher', 'disaster_officer', 'responder'].includes(user.role) ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@aegis.gov');
      setPassword('Password@123');
    } else if (role === 'dispatcher') {
      setEmail('dispatcher@rescue360.gov');
      setPassword('Password@123');
    } else if (role === 'officer') {
      setEmail('officer@rescue360.gov');
      setPassword('Password@123');
    } else {
      setEmail('citizen@aegis.org');
      setPassword('Password@123');
    }
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <Card glow className="p-7">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-white">RESCUE360 Command Sign In</h1>
          <p className="text-xs text-slate-400 mt-1">
            Access dispatcher coordination, satellite EO, or citizen controls
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aegis.gov"
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Authenticating...' : 'Sign In to RESCUE360'}
          </Button>
        </form>

        <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-3 text-xs space-y-2">
          <p className="font-mono text-slate-400 uppercase text-[10px]">Quick Demo Credentials (Seeded)</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="rounded-lg bg-[#00E5FF]/15 px-2.5 py-1.5 text-[#00E5FF] hover:bg-[#00E5FF]/25"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo('dispatcher')}
              className="rounded-lg bg-[#0099FF]/15 px-2.5 py-1.5 text-sky-300 hover:bg-[#0099FF]/25"
            >
              Dispatcher
            </button>
            <button
              type="button"
              onClick={() => fillDemo('officer')}
              className="rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-amber-300 hover:bg-amber-400/25"
            >
              Disaster Officer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('public')}
              className="rounded-lg bg-white/10 px-2.5 py-1.5 text-slate-200 hover:bg-white/20"
            >
              Citizen
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          Need a citizen account?{' '}
          <Link to="/register" className="text-cyan-400 hover:underline">
            Register here
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default Login;
