# NanDev Portfolio (Next.js App Router + TypeScript + Tailwind CSS)

Proyek hasil migrasi dari `PortfolioNew` asli ke **TypeScript (`.ts`/`.tsx`)** dengan seluruh animasi asli tetap dipertahankan (WebGL, GSAP + ScrollTrigger, Lenis, kursor air, intro grid, service section, dan transisi antar section).

## Perubahan yang Sudah Diterapkan
- Seluruh file di `components/`, `data/`, `utils/`, `src/app/`, `src/components/`, dan `src/lib/` sudah dikonversi ke **TypeScript** (`.ts` / `.tsx`) dengan `tsconfig.json`.
- **11 komponen WebGL/shader tak terpakai** di `src/components/` sudah dibersihkan agar proyek ringan (hanya `TextLoop.tsx` yang benar-benar dipakai).
- **Bug case-sensitivity audio diperbaiki**: `public/assets/button.MP3` → `public/assets/button.mp3` (aman untuk Linux/Vercel).
- **Bug typo Tailwind diperbaiki**: `md:text-[4prem]` → `md:text-[4rem]` di `components/service-section.tsx`.
- **Metadata SEO ditambahkan** di `src/app/layout.tsx` (`NanDev — Web Developer & AI/ML Engineer`).
- **Teks identitas & proyek diperbarui**:
  - `data/information.ts`: `name: "NanDev"`, `role`, `services`, plus kontak Anda.
  - `data/work.ts`: **LogByte**, **Satyavrata Company Profile**, **Violation Reporting**, **UMKM Lodaya**.
  - `components/hero-section.tsx`: `Alymnf` → `{information.name}`, `alt="aliyyul munif"` → `alt={information.name}`, `WEBSITE Developer` → `WEB & AI/ML Engineer`.
  - `components/description-section.tsx` & `components/about-section.tsx`: mencakup layanan **Website** dan **Artificial Intelligence**.

## Aset yang Tinggal Anda Ganti Nanti
Path foto sengaja dibiarkan sama agar tinggal timpa file:
- `public/assets/munif-chrome.webp` & `public/assets/munif.png` (foto hero)
- `public/assets/logo.svg`, `public/assets/photo.webp`
- `public/assets/work/4.webp`–`7.webp` & `public/assets/work/bg/4.webp`–`7.webp`
- `public/assets/about/1.webp`–`4.webp` & `public/assets/contact/1.webp`–`10.webp`

## Menjalankan Proyek
```bash
npm install
npm run dev
```
