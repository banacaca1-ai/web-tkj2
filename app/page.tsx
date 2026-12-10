'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AudioPlayer from '@/components/AudioPlayer';
import Link from 'next/link';
import { ShieldCheck, Image as ImageIcon, Users } from 'lucide-react';

interface Member {
  id: string;
  name: string;
  role: string;
  photo_url: string;
}

interface GalleryItem {
  id: string;
  title: string;
  media_url: string;
  media_type: 'image' | 'video';
}

const ROLE_PRIORITY: Record<string, number> = {
  'Wali Kelas': 1,
  'Ketua Kelas': 2,
  'Wakil Ketua Kelas': 3,
  'Bendahara': 4,
  'Keamanan': 5,
  'Kesehatan': 6,
  'Kebersihan': 7,
  'Murid Biasa': 8,
};

export default function HomePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [audioSettings, setAudioSettings] = useState({ audio_url: '', is_active: true });
  const [selectedMedia, setSelectedMedia] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data: membersData } = await supabase.from('members').select('*');
    if (membersData) {
      const sorted = [...membersData].sort((a, b) => {
        const rankA = ROLE_PRIORITY[a.role] || 99;
        const rankB = ROLE_PRIORITY[b.role] || 99;
        if (rankA !== rankB) return rankA - rankB;
        return a.name.localeCompare(b.name, 'id', { sensitivity: 'base' });
      });
      setMembers(sorted);
    }

    const { data: galleryData } = await supabase
      .from('gallery')
      .select('*')
      .order('created_at', { ascending: false });
    if (galleryData) setGallery(galleryData);

    const { data: settingsData } = await supabase.from('settings').select('*').eq('id', 1).single();
    if (settingsData) setAudioSettings(settingsData);
  }

  return (
    <main className="min-h-screen pb-24">
      {/* Navbar */}
      <nav className="sticky top-4 z-40 max-w-6xl mx-auto px-4">
        <div className="liquid-glass rounded-full px-6 py-3 flex items-center justify-between">
          <span className="font-bold tracking-wide text-sm md:text-base truncate">
            X - TKJ 2
          </span>
          <div className="flex items-center gap-4 text-xs md:text-sm">
            <a href="#struktur" className="hover:text-purple-300 transition">Struktur Kelas</a>
            <a href="#galeri" className="hover:text-purple-300 transition">Galeri</a>
            <Link
              href="/admin"
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center gap-1.5 transition"
            >
              <ShieldCheck className="w-4 h-4" /> Admin
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-5xl mx-auto px-4 pt-16 pb-12 text-center">
        <div className="liquid-glass rounded-3xl p-8 md:p-14">
          <span className="inline-block px-4 py-1 rounded-full text-xs font-semibold tracking-widest uppercase bg-purple-500/30 border border-purple-300/30 mb-4">
            Official Class Portal
          </span>
          <h1 className="text-2xl md:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white via-purple-100 to-blue-200 bg-clip-text text-transparent">
            X - TEKNIK KOMPUTER JARINGAN DAN TELEKOMUNIKASI 2
          </h1>
          <p className="mt-4 text-white/75 max-w-2xl mx-auto text-sm md:text-base">
            Ruang digital kebersamaan, struktur pengurus, serta arsip foto dan video kegiatan kelas kita.
          </p>
        </div>
      </header>

      {/* Bagian Struktur & Daftar Siswa */}
      <section id="struktur" className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 rounded-2xl liquid-glass">
            <Users className="w-6 h-6 text-purple-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Struktur & Anggota Kelas</h2>
            <p className="text-xs text-white/60">Tersusun berdasarkan jabatan dan urutan abjad</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
          {members.map((member) => (
            <div key={member.id} className="liquid-glass-card rounded-3xl p-4 text-center flex flex-col items-center">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden border-2 border-white/25 mb-3 bg-white/5">
                <img
                  src={member.photo_url}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <span
                className={`px-3 py-0.5 rounded-full text-[11px] font-semibold mb-2 ${
                  member.role === 'Wali Kelas'
                    ? 'bg-amber-500/30 text-amber-200 border border-amber-400/40'
                    : member.role === 'Murid Biasa'
                    ? 'bg-white/10 text-white/80'
                    : 'bg-purple-500/30 text-purple-200 border border-purple-400/40'
                }`}
              >
                {member.role}
              </span>
              <h3 className="font-bold text-sm md:text-base leading-snug">{member.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Bagian Galeri Foto & Video */}
      <section id="galeri" className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 rounded-2xl liquid-glass">
            <ImageIcon className="w-6 h-6 text-blue-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Galeri Foto & Video</h2>
            <p className="text-xs text-white/60">Dokumentasi publik kegiatan kelas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {gallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedMedia(item)}
              className="liquid-glass-card rounded-3xl overflow-hidden cursor-pointer group"
            >
              <div className="aspect-video bg-black/40 relative overflow-hidden">
                {item.media_type === 'video' ? (
                  <video src={item.media_url} className="w-full h-full object-cover" muted />
                ) : (
                  <img
                    src={item.media_url}
                    alt={item.title || 'Galeri Kelas'}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                )}
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold bg-black/50 backdrop-blur-md">
                  {item.media_type}
                </span>
              </div>
              {item.title && (
                <div className="p-4">
                  <p className="text-sm font-medium text-white/90">{item.title}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Modal Preview Penuh */}
      {selectedMedia && (
        <div
          onClick={() => setSelectedMedia(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full liquid-glass rounded-3xl p-4" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.media_type === 'video' ? (
              <video src={selectedMedia.media_url} controls autoPlay className="w-full max-h-[75vh] rounded-2xl" />
            ) : (
              <img src={selectedMedia.media_url} alt={selectedMedia.title} className="w-full max-h-[75vh] object-contain rounded-2xl" />
            )}
            <div className="mt-3 flex justify-between items-center px-2">
              <p className="font-semibold">{selectedMedia.title}</p>
              <button onClick={() => setSelectedMedia(null)} className="px-4 py-1.5 rounded-full bg-white/20 text-sm">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Audio Player */}
      <AudioPlayer audioUrl={audioSettings.audio_url} isActive={audioSettings.is_active} />
    </main>
  );
}