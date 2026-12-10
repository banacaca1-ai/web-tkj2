'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Trash2, Upload, ArrowLeft } from 'lucide-react';

const ROLES = [
  'Wali Kelas',
  'Ketua Kelas',
  'Wakil Ketua Kelas',
  'Bendahara',
  'Keamanan',
  'Kesehatan',
  'Kebersihan',
  'Murid Biasa',
];

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [role, setRole] = useState('Murid Biasa');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [members, setMembers] = useState<any[]>([]);

  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [gallery, setGallery] = useState<any[]>([]);

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn) loadAdminData();
  }, [isLoggedIn]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      setIsLoggedIn(true);
      setError('');
    } else {
      setError('Username atau password salah!');
    }
  }

  async function loadAdminData() {
    const { data: m } = await supabase.from('members').select('*').order('created_at', { ascending: false });
    if (m) setMembers(m);
    const { data: g } = await supabase.from('gallery').select('*').order('created_at', { ascending: false });
    if (g) setGallery(g);
  }

  async function uploadToStorage(file: File, folder: string) {
    const fileName = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
    const { error } = await supabase.storage.from('class-media').upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage.from('class-media').getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!photoFile || !name) return;
    setLoading(true);
    try {
      const photoUrl = await uploadToStorage(photoFile, 'members');
      await supabase.from('members').insert([{ name, role, photo_url: photoUrl }]);
      setName('');
      setPhotoFile(null);
      loadAdminData();
      alert('Anggota berhasil ditambahkan!');
    } catch (err) {
      alert('Gagal mengunggah foto.');
    }
    setLoading(false);
  }

  async function handleAddGallery(e: React.FormEvent) {
    e.preventDefault();
    if (!mediaFile) return;
    setLoading(true);
    try {
      const mediaUrl = await uploadToStorage(mediaFile, 'gallery');
      const mediaType = mediaFile.type.startsWith('video') ? 'video' : 'image';
      await supabase.from('gallery').insert([{ title: mediaTitle, media_url: mediaUrl, media_type: mediaType }]);
      setMediaTitle('');
      setMediaFile(null);
      loadAdminData();
      alert('Media berhasil diposting!');
    } catch (err) {
      alert('Gagal mengunggah media.');
    }
    setLoading(false);
  }

  async function handleUpdateAudio(e: React.FormEvent) {
    e.preventDefault();
    if (!audioFile) return;
    setLoading(true);
    try {
      const audioUrl = await uploadToStorage(audioFile, 'audio');
      await supabase.from('settings').update({ audio_url: audioUrl, is_active: true }).eq('id', 1);
      setAudioFile(null);
      alert('Musik latar berhasil diperbarui!');
    } catch (err) {
      alert('Gagal mengunggah audio.');
    }
    setLoading(false);
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="liquid-glass rounded-3xl p-8 max-w-md w-full space-y-4">
          <Link href="/" className="text-xs text-white/70 hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Website
          </Link>
          <h1 className="text-2xl font-bold">Login Admin TKJ 2</h1>
          {error && <p className="text-red-300 text-sm">{error}</p>}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 outline-none"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 outline-none"
            required
          />
          <button type="submit" className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 font-bold transition">
            Masuk Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 py-10 space-y-8">
      <div className="flex justify-between items-center liquid-glass rounded-3xl p-5">
        <h1 className="text-xl font-bold">Dashboard Admin - X TKJ 2</h1>
        <Link href="/" className="px-4 py-2 rounded-full bg-white/15 text-sm">Lihat Website</Link>
      </div>

      <div className="liquid-glass rounded-3xl p-6">
        <h2 className="text-lg font-bold mb-4">1. Tambah Wali Kelas / Siswa</h2>
        <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Nama Lengkap"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/20"
            required
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-4 py-2.5 rounded-2xl bg-zinc-900 border border-white/20"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-purple-600 file:text-white"
            required
          />
          <button disabled={loading} type="submit" className="md:col-span-3 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 font-semibold">
            {loading ? 'Mengunggah...' : 'Simpan Anggota'}
          </button>
        </form>

        <div className="mt-6 space-y-2 max-h-60 overflow-y-auto">
          {members.map((m) => (
            <div key={m.id} className="flex items-center justify-between bg-white/5 px-4 py-2 rounded-xl">
              <span><strong>{m.name}</strong> — <span className="text-purple-300 text-sm">{m.role}</span></span>
              <button
                onClick={async () => {
                  await supabase.from('members').delete().eq('id', m.id);
                  loadAdminData();
                }}
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="liquid-glass rounded-3xl p-6">
        <h2 className="text-lg font-bold mb-4">2. Posting Foto / Video Galeri</h2>
        <form onSubmit={handleAddGallery} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Judul / Caption (Opsional)"
            value={mediaTitle}
            onChange={(e) => setMediaTitle(e.target.value)}
            className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/20"
          />
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white"
            required
          />
          <button disabled={loading} type="submit" className="md:col-span-2 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 font-semibold">
            {loading ? 'Mengunggah...' : 'Posting ke Galeri'}
          </button>
        </form>

        <div className="mt-6 space-y-2 max-h-60 overflow-y-auto">
          {gallery.map((g) => (
            <div key={g.id} className="flex items-center justify-between bg-white/5 px-4 py-2 rounded-xl">
              <span className="truncate">{g.title || 'Tanpa Judul'} ({g.media_type})</span>
              <button
                onClick={async () => {
                  await supabase.from('gallery').delete().eq('id', g.id);
                  loadAdminData();
                }}
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="liquid-glass rounded-3xl p-6">
        <h2 className="text-lg font-bold mb-4">3. Ubah Sound / Musik Latar Belakang</h2>
        <form onSubmit={handleUpdateAudio} className="flex flex-col md:flex-row gap-4 items-center">
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
            className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-pink-600 file:text-white"
            required
          />
          <button disabled={loading} type="submit" className="px-6 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-500 font-semibold flex items-center gap-2">
            <Upload className="w-4 h-4" /> Simpan Musik Latar
          </button>
        </form>
      </div>
    </div>
  );
}
