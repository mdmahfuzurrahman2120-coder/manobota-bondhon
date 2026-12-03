"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Camera, X, ChevronLeft, ChevronRight, Upload, LogIn, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { bnNum, formatDateBn } from "@/lib/constants";
import Modal, { inputCls } from "@/components/Modal";

type Photo = { id: string; title: string | null; image_url: string; storage_path: string | null; uploaded_by: string | null; created_at: string };

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [logged, setLogged] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("program_photos").select("*").order("created_at", { ascending: false });
    setPhotos((data as Photo[]) ?? []);
  }, []);

  useEffect(() => {
    load();
    supabase.auth.getSession().then(({ data }) => {
      setLogged(!!data.session);
      setIsAdmin((process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim()).includes(data.session?.user?.email ?? ""));
    });
  }, [load]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    const safe = file.name.replace(/[^\w.\-]/g, "_");
    const path = `${Date.now()}-${safe}`;
    const { error: upErr } = await supabase.storage.from("program-images").upload(path, file);
    if (!upErr) {
      const { data: pub } = supabase.storage.from("program-images").getPublicUrl(path);
      const { data: session } = await supabase.auth.getSession();
      await supabase.from("program_photos").insert({
        title: title || null,
        image_url: pub.publicUrl,
        storage_path: path,
        uploaded_by: session.session?.user?.email ?? null,
      });
      setUploadOpen(false);
      setFile(null);
      setPreview(null);
      setTitle("");
      load();
    }
    setBusy(false);
  }

  async function removePhoto(p: Photo) {
    if (!confirm("এই ছবিটি মুছে ফেলবেন?")) return;
    if (p.storage_path) await supabase.storage.from("program-images").remove([p.storage_path]);
    await supabase.from("program_photos").delete().eq("id", p.id);
    load();
  }

  function pickFile(f: File | null) {
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
    else setPreview(null);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Camera className="text-[#b81d18]" size={26} />
            <h1 className="font-heading text-3xl font-black text-slate-900">প্রোগ্রাম ও গ্যালারি</h1>
          </div>
          <p className="mt-2 text-slate-600">
            আমাদের রক্তদান কর্মসূচি, সচেতনতা ক্যাম্পেইন ও অনুষ্ঠানের মুহূর্তগুলো — মোট {bnNum(photos.length)}টি ছবি।
          </p>
        </div>
        {logged ? (
          <button onClick={() => setUploadOpen(true)}
            className="sm:ml-auto flex items-center justify-center gap-1.5 rounded-xl bg-[#b81d18] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#d42722]">
            <Upload size={17} /> ছবি আপলোড করুন
          </button>
        ) : (
          <Link href="/login"
            className="sm:ml-auto flex items-center justify-center gap-1.5 rounded-xl border border-slate-400 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">
            <LogIn size={16} /> আপলোড করতে লগইন করুন
          </Link>
        )}
      </div>

      {photos.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-400 bg-white/50 p-14 text-center">
          <Camera size={44} className="mx-auto text-slate-400" />
          <p className="mt-4 font-heading text-lg font-bold text-slate-600">এখনো কোনো ছবি যোগ করা হয়নি</p>
          <p className="mt-1 text-sm text-slate-500">প্রথম প্রোগ্রামের ছবি আপলোড করে গ্যালারির সূচনা করুন।</p>
        </div>
      ) : (
        <div className="mt-8 columns-2 gap-4 sm:columns-3 lg:columns-4 [column-fill:_balance]">
          {photos.map((p, i) => (
            <div key={p.id} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <button onClick={() => setLightbox(i)} className="block w-full">
                <Image src={p.image_url} alt={p.title ?? "প্রোগ্রামের ছবি"} width={600} height={450} unoptimized
                  className="w-full object-cover transition duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                {p.title && (
                  <p className="absolute bottom-0 w-full px-3 py-2.5 text-left text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">
                    {p.title}
                  </p>
                )}
              </button>
              {isAdmin && (
                <button onClick={() => removePhoto(p)} title="মুছুন"
                  className="absolute right-2 top-2 rounded-full bg-red-600/90 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-red-500">
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* লাইটবক্স */}
      {lightbox !== null && photos[lightbox] && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4" onClick={() => setLightbox(null)}>
          <button className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20" aria-label="বন্ধ">
            <X size={24} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + photos.length) % photos.length); }}
            className="absolute left-3 sm:left-8 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="পূর্ববর্তী">
            <ChevronLeft size={26} />
          </button>
          <div className="max-h-[88vh] max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={photos[lightbox].image_url} alt={photos[lightbox].title ?? "ছবি"} width={1200} height={900} unoptimized
              className="max-h-[80vh] w-auto rounded-xl object-contain" />
            {photos[lightbox].title && (
              <p className="mt-3 text-center font-heading text-lg font-bold text-white">{photos[lightbox].title}</p>
            )}
            <p className="mt-1 text-center text-xs text-slate-400">{formatDateBn(photos[lightbox].created_at)}</p>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % photos.length); }}
            className="absolute right-3 sm:right-8 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="পরবর্তী">
            <ChevronRight size={26} />
          </button>
        </div>
      )}

      {/* আপলোড মোডাল */}
      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="ছবি আপলোড করুন">
        <form onSubmit={upload} className="space-y-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="ছবির শিরোনাম (যেমন: শুক্রবারের রক্তদান ক্যাম্প) *" className={inputCls} />
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-600 bg-[#0d0f14] p-8 text-center transition hover:border-[#b81d18]">
            {preview ? (
              <Image src={preview} alt="প্রিভিউ" width={300} height={200} unoptimized className="max-h-48 rounded-lg object-contain" />
            ) : (
              <>
                <Upload size={32} className="text-slate-500" />
                <p className="text-sm text-slate-400">ডিভাইস থেকে ছবি নির্বাচন করুন (ক্লিক করুন)</p>
              </>
            )}
            <input required type="file" accept="image/*" className="hidden"
              onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
          </label>
          <button type="submit" disabled={busy || !file}
            className="w-full rounded-lg bg-[#b81d18] py-3 text-sm font-bold text-white transition hover:bg-[#d42722] disabled:opacity-50">
            {busy ? "আপলোড হচ্ছে..." : "আপলোড করুন"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
