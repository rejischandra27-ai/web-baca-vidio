import React, { useState } from 'react';
import { Leaf, Eye, EyeOff, Lock, Mail, ArrowLeft, Database, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function DashboardLogin({ isConfigured, onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return;

    setErrorMsg('');
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        if (error.message.toLowerCase().includes('invalid login')) {
          setErrorMsg('Email atau kata sandi belum cocok. Silakan periksa kembali.');
        } else {
          setErrorMsg(error.message);
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Terjadi kendala saat mencoba masuk.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f9f4] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/', 'home')}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#e8f5e9] text-[#1b4d24] text-sm font-semibold border border-[#c8e6c9] shadow-sm transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Website Utama</span>
        </button>

        <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-xl border border-[#d5ead3]">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-16 h-16 rounded-2xl bg-[#2e7d32]/10 text-[#2e7d32] flex items-center justify-center mb-4">
              <Leaf size={34} className="fill-[#2e7d32]/20" />
            </div>
            <h1 className="font-storybook text-2xl sm:text-3xl font-bold text-[#0e2b17]">
              Dashboard Guru Echo Green
            </h1>
            <p className="mt-2 text-base text-[#335e3d]">
              Masuk untuk menambah, mengubah, atau menghapus Buku, Video, dan Kontributor.
            </p>
          </div>

          {!isConfigured ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-left space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
                <Database size={20} className="shrink-0" />
                <span>Sambungkan Supabase Terlebih Dahulu</span>
              </div>
              <p className="text-sm text-amber-900/90 leading-relaxed">
                Aplikasi Dashboard sudah siap digunakan, namun proyek ini belum tersambung ke akun Supabase Anda. Lakukan 3 langkah mudah berikut:
              </p>
              <ol className="text-sm text-amber-950 space-y-2 list-decimal list-inside">
                <li>
                  Buat proyek gratis di <b>supabase.com</b>, lalu buka menu <b>SQL Editor</b> dan jalankan isi file{' '}
                  <code className="px-1.5 py-0.5 bg-white rounded border">supabase/setup.sql</code>.
                </li>
                <li>
                  Di menu <b>Authentication → Users</b>, klik <b>Add User</b> untuk membuat Email &amp; Kata Sandi akun guru.
                </li>
                <li>
                  Salin <b>Project URL</b> dan <b>anon public key</b> (dari <i>Project Settings → API</i>) ke file{' '}
                  <code className="px-1.5 py-0.5 bg-white rounded border">.env</code> atau Environment Variables Vercel sebagai{' '}
                  <code className="px-1.5 py-0.5 bg-white rounded border">VITE_SUPABASE_URL</code> dan{' '}
                  <code className="px-1.5 py-0.5 bg-white rounded border">VITE_SUPABASE_ANON_KEY</code>.
                </li>
              </ol>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 size={16} />
                <span>Sementara itu, halaman website utama tetap berjalan normal dengan koleksi bawaan.</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-base font-bold text-[#0e2b17] mb-2">
                  Email Guru / Admin
                </label>
                <div className="relative">
                  <Mail
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#406349]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contoh: guru@echogreen.id"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base text-[#0e2b17] bg-[#f9fcf9]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-base font-bold text-[#0e2b17] mb-2">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#406349]"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-12 pr-14 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base text-[#0e2b17] bg-[#f9fcf9]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl text-[#406349] hover:bg-[#e8f5e9] cursor-pointer"
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#5c8567]">
                  Tips: Klik ikon mata di sebelah kanan untuk melihat kata sandi agar tidak salah ketik.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-lg shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
              >
                {isLoading ? 'Sedang Memeriksa...' : 'Masuk ke Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
