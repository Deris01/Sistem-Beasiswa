import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function DashboardMahasiswa() {
  const [link, setLink] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [statusAkhir, setStatusAkhir] = useState('Pending');
  
  // 1. STATE BARU UNTUK CATATAN
  const [catatan, setCatatan] = useState(''); 
  
  const userId = localStorage.getItem('user_id');
  const navigate = useNavigate();

  // FUNGSI UNTUK AMBIL STATUS DARI DATABASE
  const fetchStatus = async () => {
    if (!userId) return;

    const { data, error } = await supabase
      .from('pengajuan_beasiswa')
      .select('status_akhir, catatan_admin') // 2. TAMBAHKAN KOLOM CATATAN DI SINI
      .eq('mahasiswa_id', userId)
      .maybeSingle();

    if (data) {
      setStatusAkhir(data.status_akhir);
      // 3. JIKA ADA CATATAN, SIMPAN KE STATE
      if (data.catatan_admin) {
        setCatatan(data.catatan_admin);
      }
    }
  };

  useEffect(() => {
    fetchStatus();
    
    // Proteksi Route
    const role = localStorage.getItem('user_role');
    if (!role || role !== 'Mahasiswa') {
      navigate('/'); 
    }
  }, [navigate, userId]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleAjukan = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await supabase
      .from('pengajuan_beasiswa')
      .insert([{ mahasiswa_id: userId, link_dokumen: link, status_akhir: 'Pending' }]);

    if (error) {
      alert('Gagal mengirim pengajuan: ' + error.message);
    } else {
      setMessage('Pengajuan berhasil dikirim! Tunggu verifikasi admin.');
      setLink('');
      fetchStatus(); 
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-blue-200 animate-gradient flex items-center justify-center p-6 md:p-8 overflow-hidden">
      <div className="max-w-2xl w-full relative"> 
        {/* Ornamen Dekoratif */}
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl"></div>

        <div className="relative flex justify-between items-end mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
              PORTAL <span className="text-blue-600">BEASISWA</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">Lengkapi dokumen pengajuan Anda</p>
          </div>
          <button 
            onClick={handleLogout} 
            className="group flex items-center gap-2 px-6 py-2.5 bg-white/80 backdrop-blur-md border border-red-100 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all duration-300 font-bold shadow-sm"
          >
            <span>Keluar</span>
          </button>
        </div>

        <div className="relative bg-white/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-blue-900/10 p-8 md:p-12 border border-white/50 text-left">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-8 bg-blue-600 rounded-full"></div>
            <h2 className="text-2xl font-bold text-slate-800">Formulir Digital</h2>
          </div>

          <form onSubmit={handleAjukan} className="space-y-8">
            <div className="group">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">
                Link Dokumen Pendukung (G-Drive/PDF)
              </label>
              <input 
                type="url" 
                className="w-full px-4 py-4 bg-slate-50/50 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:bg-white outline-none transition-all duration-300 text-slate-700 font-medium" 
                placeholder="https://drive.google.com/your-file"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                required
              />
            </div>

            <button 
              disabled={isLoading}
              className="relative w-full overflow-hidden group py-4 bg-slate-900 text-white rounded-2xl font-black tracking-wide shadow-xl transition-all duration-500 hover:shadow-blue-500/25 disabled:opacity-50"
            >
              <span className="relative z-10">{isLoading ? 'MEMPROSES...' : 'SUBMIT PENGAJUAN'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </button>
          </form>

          {/* --- STATUS TRACKER --- */}
          <div className="mt-12 pt-8 border-t border-slate-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Status Pengajuan</h3>
            </div>
            
            <div className="relative flex justify-between px-2">
              <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-100 -z-0"></div>
              
              {[
                { label: 'Terkirim', check: true },
                { 
                  label: 'Verifikasi', 
                  check: statusAkhir === 'Diterima' || statusAkhir === 'Ditolak' || statusAkhir === 'Pending' || !!message 
                },
                { 
                  label: 'Keputusan', 
                  check: statusAkhir === 'Diterima' || statusAkhir === 'Ditolak' 
                } 
              ].map((item, idx) => (
                <div key={idx} className="relative z-10 flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-md transition-all duration-500 ${
                    item.check ? 'bg-blue-600 text-white scale-110' : 'bg-slate-200 text-slate-400'
                  }`}>
                    {item.check ? "✓" : idx + 1}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    item.check ? 'text-blue-600' : 'text-slate-400'
                  }`}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {message && (
            <div className="mt-8 p-5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 rounded-2xl text-center font-bold text-sm italic">
              {message}
            </div>
          )}

          {/* 4. BLOK UI UNTUK MENAMPILKAN CATATAN ADMIN */}
          {catatan && (
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
              <div className="mt-1 w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"></div>
              <div>
                <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Catatan Evaluasi Admin</h4>
                <p className="text-sm text-amber-900 font-medium">{catatan}</p>
              </div>
            </div>
          )}
          
        </div>
        
        <p className="text-center mt-10 text-slate-400 text-xs font-bold tracking-widest uppercase opacity-60">
          Universitas Pamulang • Teknik Informatika
        </p>
      </div>
    </div>
  );
}