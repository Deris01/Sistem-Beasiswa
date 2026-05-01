import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function DashboardAdmin() {
  const [list, setList] = useState([]);
  // 1. STATE UNTUK MENYIMPAN INPUT CATATAN SEMENTARA
  const [catatanInput, setCatatanInput] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('user_role');
    if (!role || role !== 'Admin') {
      navigate('/');
    }
    fetchPengajuan();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const fetchPengajuan = async () => {
    // Tanda '*' sudah otomatis mengambil kolom catatan_admin
    const { data } = await supabase
      .from('pengajuan_beasiswa')
      .select('*, users(nama_lengkap)');
    setList(data || []);
  };

  // 2. FUNGSI UPDATE STATUS SEKARANG MEMBAWA DATA CATATAN
  const updateStatus = async (id, status) => {
    // Ambil catatan dari state input, jika kosong gunakan string kosong
    const catatan = catatanInput[id] !== undefined ? catatanInput[id] : ''; 
    
    const { error } = await supabase
      .from('pengajuan_beasiswa')
      .update({ 
        status_akhir: status,
        catatan_admin: catatan 
      })
      .eq('id', id);

    if (!error) {
      alert(`Status berhasil diubah menjadi ${status}`);
      fetchPengajuan(); // Refresh tabel
    } else {
      alert('Gagal mengupdate status: ' + error.message);
    }
  };

  // 3. FUNGSI UNTUK MENANGANI PERUBAHAN TEKS PADA INPUT CATATAN
  const handleCatatanChange = (id, value) => {
    setCatatanInput(prev => ({
      ...prev,
      [id]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-blue-200 animate-gradient flex items-center justify-center p-4 md:p-8 overflow-hidden">
      
      <div className="max-w-6xl w-full relative">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-blue-400/20 rounded-full blur-[100px]"></div>
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-400/20 rounded-full blur-[100px]"></div>

        <div className="relative flex justify-between items-end mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
              PANEL <span className="text-blue-600">VERIFIKASI</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">Manajemen Pengajuan Beasiswa</p>
          </div>
          <button 
            onClick={handleLogout}
            className="group flex items-center gap-2 px-6 py-2.5 bg-white/80 backdrop-blur-md border border-red-100 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all duration-300 font-bold shadow-sm"
          >
            <span>Keluar</span>
          </button>
        </div>

        {/* --- STATS CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 relative">
          <div className="bg-white/70 backdrop-blur-lg p-6 rounded-[2rem] border border-white/50 shadow-xl shadow-blue-900/5">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Pengajuan</p>
            <h3 className="text-3xl font-black text-slate-900">{list.length}</h3>
          </div>
          <div className="bg-white/70 backdrop-blur-lg p-6 rounded-[2rem] border border-white/50 shadow-xl shadow-blue-900/5">
            <p className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-1">Disetujui</p>
            <h3 className="text-3xl font-black text-emerald-600">
              {list.filter(item => item.status_akhir === 'Diterima').length}
            </h3>
          </div>
          <div className="bg-white/70 backdrop-blur-lg p-6 rounded-[2rem] border border-white/50 shadow-xl shadow-blue-900/5">
            <p className="text-xs font-black text-amber-400 uppercase tracking-widest mb-1">Pending</p>
            <h3 className="text-3xl font-black text-amber-600">
              {list.filter(item => item.status_akhir !== 'Diterima' && item.status_akhir !== 'Ditolak').length}
            </h3>
          </div>
        </div>

        <div className="relative bg-white/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-blue-900/10 overflow-hidden border border-white/50">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/5 border-b border-slate-200/50">
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Mahasiswa</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Dokumen</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="p-6 text-xs font-black text-slate-400 uppercase tracking-[0.2em] text-center w-64">Evaluasi & Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((item) => (
                  <tr key={item.id} className="hover:bg-white/50 transition-colors group">
                    <td className="p-6">
                      <div className="font-bold text-slate-800 tracking-tight">{item.users?.nama_lengkap}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ID: {String(item.id).slice(0, 8)}</div>
                    </td>
                    <td className="p-6">
                      <a href={item.link_dokumen} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-blue-600 hover:text-indigo-700 font-bold text-sm transition-colors">
                        Buka File
                      </a>
                    </td>
                    <td className="p-6">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        item.status_akhir === 'Diterima' ? 'bg-emerald-100 text-emerald-600 border border-emerald-200' : 
                        item.status_akhir === 'Ditolak' ? 'bg-rose-100 text-rose-600 border border-rose-200' : 
                        'bg-amber-100 text-amber-600 border border-amber-200'
                      }`}>
                        {item.status_akhir}
                      </span>
                    </td>
                    <td className="p-6">
                      {/* 4. AREA AKSI SEKARANG MEMILIKI INPUT CATATAN */}
                      <div className="flex flex-col gap-3">
                        <input 
                          type="text" 
                          placeholder="Ketik alasan/catatan..." 
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 transition-colors text-slate-700"
                          value={catatanInput[item.id] !== undefined ? catatanInput[item.id] : (item.catatan_admin || '')}
                          onChange={(e) => handleCatatanChange(item.id, e.target.value)}
                        />
                        <div className="flex justify-center gap-2">
                          <button onClick={() => updateStatus(item.id, 'Diterima')} className="flex-1 bg-slate-900 text-white px-2 py-2 rounded-xl text-[10px] font-black tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-slate-900/10 active:scale-95">TERIMA</button>
                          <button onClick={() => updateStatus(item.id, 'Ditolak')} className="flex-1 bg-white border border-slate-200 text-slate-500 px-2 py-2 rounded-xl text-[10px] font-black tracking-widest hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all active:scale-95">TOLAK</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <p className="text-center mt-10 text-slate-400 text-[10px] font-bold tracking-[0.3em] uppercase opacity-60">
          Universitas Pamulang • Administrator System
        </p>
      </div>
    </div>
  );
}