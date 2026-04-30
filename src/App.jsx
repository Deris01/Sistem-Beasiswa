import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DashboardMahasiswa from './pages/DashboardMahasiswa';
import DashboardAdmin from './pages/DashboardAdmin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/mahasiswa" element={<DashboardMahasiswa />} />
        <Route path="/admin" element={<DashboardAdmin />} />
        {/* Jika URL asal-asalan, lempar balik ke Login */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;