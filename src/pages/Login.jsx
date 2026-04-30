import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Query ke tabel users
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password_hash', password)
      .single();

    if (error || !data) {
      alert('Email atau Password salah!');
    } else {
      // Simpan data user ke localStorage agar sistem tahu siapa yang login
      localStorage.setItem('user_role', data.role);
      localStorage.setItem('user_id', data.id);

      // Arahkan sesuai role
      if (data.role === 'Admin') {
        navigate('/admin');
      } else {
        navigate('/mahasiswa');
      }
    }
  };

  return (
  <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-blue-200 animate-gradient flex items-center justify-center p-6 overflow-hidden">
    <div className="max-w-md w-full relative">
      {/* Ornamen Blur Background */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl"></div>

      <div className="relative bg-white/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-blue-900/10 p-10 md:p-12 border border-white/50 text-center">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-3">
            LOG<span className="text-blue-600">IN</span>
          </h1>
          <p className="text-slate-500 font-medium italic text-sm">Sistem Informasi Beasiswa</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="group text-left">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
            <input 
              type="email" 
              className="w-full px-5 py-4 bg-slate-50/50 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:bg-white outline-none transition-all duration-300 text-slate-700 font-medium" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="group text-left">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
            <input 
              type="password" 
              className="w-full px-5 py-4 bg-slate-50/50 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:bg-white outline-none transition-all duration-300 text-slate-700 font-medium" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="relative w-full overflow-hidden group py-4 bg-slate-900 text-white rounded-2xl font-black tracking-wide shadow-xl transition-all duration-500 hover:shadow-blue-500/25 mt-4">
            <span className="relative z-10">MASUK KE SISTEM</span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </button>
        </form>

        <p className="mt-10 text-[10px] text-slate-400 font-bold tracking-[0.2em] uppercase opacity-60">
          Universitas Pamulang • Teknik Informatika
        </p>
      </div>
    </div>
  </div>
);
}