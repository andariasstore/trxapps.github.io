import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    try { await login(phone, password); navigate('/profile', { replace: true }); }
    catch (err) { setError(err instanceof Error ? err.message : 'LOGIN_FAILED'); }
  }
  return <div className="min-h-full px-5 py-10 flex flex-col justify-center">
    <div className="w-full max-w-sm mx-auto space-y-6">
      <div><p className="text-sm text-[#8E8E93]">Apple The Exchange TRX</p><h1 className="text-3xl font-bold text-[#1C1C1E] mt-1">Welcome back</h1><p className="text-sm text-[#8E8E93] mt-2">Sign in with your phone number.</p></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium text-[#3A3A3C]">Phone number<input required type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+60128894412" className="mt-1 w-full rounded-xl border border-[#D1D1D6] bg-white px-4 py-3 outline-none focus:border-[#007AFF]" /></label>
        <label className="block text-sm font-medium text-[#3A3A3C]">Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D1D1D6] bg-white px-4 py-3 outline-none focus:border-[#007AFF]" /></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-full bg-[#007AFF] py-3.5 text-white font-semibold disabled:opacity-50">{loading ? 'Signing in…' : 'Sign In'}</button>
      </form>
      <p className="text-center text-sm text-[#8E8E93]">New customer? <Link className="text-[#007AFF] font-semibold" to="/register">Create account</Link></p>
    </div>
  </div>;
}
