import React from 'react';
import { BookOpen, Video, Users, Printer, CheckCircle2, HelpCircle } from 'lucide-react';

export default function GuidePanel() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:border-none print:shadow-none">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2e7d32] mb-1">
            <HelpCircle size={15} /> Panduan Resmi Guru &amp; Dosen
          </div>
          <h2 className="font-storybook text-2xl sm:text-3xl font-bold text-[#0e2b17]">
            Panduan Menggunakan Dashboard Echo Green
          </h2>
          <p className="text-base text-[#335e3d] mt-1">
            Petunjuk langkah demi langkah untuk memasukkan, mengubah, dan menghapus Buku, Video, serta Kontributor.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-sm shadow-md cursor-pointer shrink-0 print:hidden"
        >
          <Printer size={18} />
          <span>Cetak / Simpan PDF Panduan</span>
        </button>
      </div>

      {/* BAGIAN 1: BUKU */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-[#e8f2e8]">
          <div className="w-11 h-11 rounded-2xl bg-[#e8f5e9] text-[#2e7d32] flex items-center justify-center">
            <BookOpen size={24} />
          </div>
          <h3 className="font-storybook text-xl font-bold text-[#0e2b17]">
            A. Cara Mengelola Buku Cerita
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#f7fbf7] border border-[#dcefdc]">
            <h4 className="font-bold text-base text-[#1b5e20] mb-2">1. Memasukkan Buku Baru</h4>
            <ol className="text-sm text-[#335e3d] space-y-2 list-decimal list-inside leading-relaxed">
              <li>Klik tab <b>Kelola Buku</b> di bagian atas.</li>
              <li>Tekan tombol hijau <b>+ Tambah Buku Baru</b>.</li>
              <li>Isi <b>Judul Buku</b>, <b>Nama Penulis</b>, pilih <b>Tema</b>, dan tulis cerita singkat.</li>
              <li>Pada kotak <b>Upload File PDF Buku</b>, pilih file <code>.pdf</code> buku cerita dari HP/laptop.</li>
              <li>(Opsional) Pilih gambar sampul. Jika kosong, halaman 1 PDF otomatis jadi sampul.</li>
              <li>Tekan <b>Simpan Buku Sekarang</b> dan tunggu proses memotong halaman per lembar selesai.</li>
            </ol>
          </div>

          <div className="p-5 rounded-2xl bg-[#f7fbf7] border border-[#dcefdc]">
            <h4 className="font-bold text-base text-[#1b5e20] mb-2">2. Mengubah (Edit) Buku</h4>
            <ol className="text-sm text-[#335e3d] space-y-2 list-decimal list-inside leading-relaxed">
              <li>Cari buku yang ingin diubah di tab <b>Kelola Buku</b>.</li>
              <li>Tekan tombol <b>Ubah</b> (ikon pensil) di samping buku tersebut.</li>
              <li>Perbaiki judul, nama penulis, usia pembaca, atau sinopsis.</li>
              <li>Jika hanya mengubah tulisan, <b>biarkan kotak PDF kosong</b> agar halaman lama tidak hilang.</li>
              <li>Tekan <b>Simpan Buku Sekarang</b>. Perubahan langsung tampil di website utama.</li>
            </ol>
          </div>

          <div className="p-5 rounded-2xl bg-[#fff8f8] border border-red-100">
            <h4 className="font-bold text-base text-red-800 mb-2">3. Menghapus Buku</h4>
            <ol className="text-sm text-red-900/90 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Pada daftar buku, tekan tombol merah <b>Hapus</b> di samping buku yang ingin dibuang.</li>
              <li>Akan muncul kotak konfirmasi bertuliskan judul buku agar tidak salah hapus.</li>
              <li>Jika sudah yakin benar, tekan <b>Ya, Hapus</b>. Jika ragu, tekan <b>Batal (Aman)</b>.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* BAGIAN 2: VIDEO */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-[#e8f2e8]">
          <div className="w-11 h-11 rounded-2xl bg-[#e8f5e9] text-[#2e7d32] flex items-center justify-center">
            <Video size={24} />
          </div>
          <h3 className="font-storybook text-xl font-bold text-[#0e2b17]">
            B. Cara Mengelola Video Animasi &amp; Video Bercerita
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[#f7fbf7] border border-[#dcefdc]">
            <h4 className="font-bold text-base text-[#1b5e20] mb-2">Tambah &amp; Ubah Video</h4>
            <ol className="text-sm text-[#335e3d] space-y-2 list-decimal list-inside leading-relaxed">
              <li>Buka tab <b>Kelola Video</b>, lalu klik <b>+ Tambah Video Baru</b> (atau <b>Ubah</b> pada video lama).</li>
              <li>Isi Judul, Nama Pembuat, dan pilih kategori <b>Video Animasi</b> atau <b>Video Bercerita</b>.</li>
              <li>
                Pilih sumber video:
                <ul className="list-disc list-inside ml-3 mt-1 space-y-1">
                  <li><b>Tempel Link Video:</b> Salin link YouTube atau Google Drive (disarankan untuk video panjang &gt; 50 MB).</li>
                  <li><b>Upload File MP4:</b> Unggah langsung file video dari perangkat (maksimal 50 MB).</li>
                </ul>
              </li>
              <li>Tekan <b>Simpan Video Sekarang</b>.</li>
            </ol>
          </div>

          <div className="p-5 rounded-2xl bg-[#f7fbf7] border border-[#dcefdc] space-y-3">
            <h4 className="font-bold text-base text-[#1b5e20]">Menghapus Video &amp; Tips Google Drive</h4>
            <p className="text-sm text-[#335e3d] leading-relaxed">
              Untuk menghapus video, klik tombol <b>Hapus</b> di kartu video lalu konfirmasi <b>Ya, Hapus</b>.
            </p>
            <div className="p-3.5 rounded-xl bg-white border border-[#c8e6c9] text-sm text-[#1b4d24] flex items-start gap-2">
              <CheckCircle2 size={18} className="text-[#2e7d32] shrink-0 mt-0.5" />
              <span>
                <b>Tips Google Drive:</b> Jika menempel link Google Drive, pastikan pengaturan berbagi file di Google Drive sudah diubah menjadi <i>"Siapa saja yang memiliki link dapat melihat"</i> agar siswa bisa memutarnya.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* BAGIAN 3: KONTRIBUTOR */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-[#e8f2e8]">
          <div className="w-11 h-11 rounded-2xl bg-[#e8f5e9] text-[#2e7d32] flex items-center justify-center">
            <Users size={24} />
          </div>
          <h3 className="font-storybook text-xl font-bold text-[#0e2b17]">
            C. Cara Mengelola Halaman Kontributor
          </h3>
        </div>
        <p className="text-sm text-[#335e3d] leading-relaxed">
          Buka tab <b>Kelola Kontributor</b> untuk menambah profil guru penulis buku atau pembuat video baru, mengubah gelar/sekolah, menautkan buku &amp; video karya utama, atau menghapus profil. Semua perubahan otomatis tampil di menu <b>Kontributor</b> pada website utama.
        </p>
      </section>
    </div>
  );
}
