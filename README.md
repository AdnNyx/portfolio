# NanDev Portfolio

Production-ready, editorial-modern interactive portfolio built for **NanDev** (Web Developer & AI/ML Engineer). Engineered with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, combining scroll-driven storytelling, custom WebGL shaders, and accessible motion systems.

> **Tech Snapshot:** `Next.js 16.3.7` · `React 19.2.8` · `TypeScript 5.8` · `Tailwind CSS 4` · `GSAP 3.15` · `Lenis 1.3` · `Framer Motion 13` · `WebGL / OGL`

## Overview

This repository hosts the personal portfolio and service showcase of **NanDev** (Mahfudin Adnan), focused on modern web engineering and applied artificial intelligence. The application emphasizes high-craft visual hierarchy, 60fps scroll choreography, and clean deployment hygiene for Vercel or any Node.js hosting platform.

### Core Capabilities Showcased

* **Website Engineering** — Editorial company profiles, interactive landing pages, digital catalogs, and full-stack web applications.
* **Artificial Intelligence** — Practical AI/ML integration, real-time monitoring workflows, and automation-ready digital systems.

### Featured Projects

| Project | Category | Summary |
| ----- | ----- | ----- |
| **LogByte** | Web Application | Real-time digital activity logging and monitoring platform for tracking system events and responding to incidents with clarity. |
| **Satyavrata Company Profile** | Web Design & Development | Modern, credible corporate website crafted to strengthen brand identity and present core services clearly. |
| **Violation Reporting** | Web Application | Secure web-based violation reporting system with structured submissions, input validation, and follow-up workflows. |
| **UMKM Lodaya** | Web Design & Development | Accessible, mobile-friendly digital product catalog built to promote local MSME goods and streamline inquiries. |

## Architecture & Visual Systems

### Typography

* **Space Grotesk** (`next/font/google`) — Primary display headings and UI labels.
* **Poppins** (`next/font/google`) — Body copy and interface readability.
* **CMU Serif** (`next/font/local`, `public/fonts/cmu-serif/`) — Italic editorial serif accents for section highlights.

### Motion & Interactive Modules

* **Smooth Scrolling:** `Lenis` synchronized with `GSAP ScrollTrigger` inside `components/smooth-scroll.tsx`.
* **State-Gated Hero Reveal:** Staggered grid block reveal (`intro-kotak`) paired with slide-up hero framing (`intro-naik`) and pointer parallax (`components/hero-section.tsx`).
* **Scroll-Linked Storytelling:**
  * Word/text blur reveal (`components/description-section.tsx`)
  * Progressive SVG handwriting stroke reveal (`components/tulisan-service.tsx`)
  * Full-viewport 2D canvas & curved perspective line transitions (`components/line-section.tsx`)
  * Vertical column wipe & dark-to-light theme transition into About and Contact (`components/service-section.tsx`)
* **WebGL Showcases:** Hardware-accelerated card carousels and ripple distortions (`components/selected-work.tsx`, `components/service-section.tsx`, `components/riak.ts`, `components/latar-kotak.tsx`, `components/kartu-melayang.tsx`).
* **Micro-Interactions:** Adaptive `mix-blend-difference` navbar (`components/navbar.tsx`), character-split hover roll buttons with corner brackets (`components/button-1.tsx`–`3.tsx`, `components/button-submit.tsx`), and custom desktop pointer effect (`components/kursor-air.tsx`).
* **Performance & Accessibility:** Respects `prefers-reduced-motion` across motion modules, limits WebGL pixel ratio (`dpr`) and shader tap counts for smoother frame pacing, and avoids unnecessary CPU rasterization on large hero media.

## Project Structure

```text
Portfolio/
├── components/
│   ├── about-section.tsx         # Dashed crosshair grid + profile overview
│   ├── animated-border.tsx       # Rotating conic-gradient highlight wrapper
│   ├── button-1.tsx              # Character-split interactive button variants
│   ├── button-2.tsx
│   ├── button-3.tsx              # Bracketed CTA link/button (optional href)
│   ├── button-sound.tsx          # Interactive audio trigger
│   ├── button-submit.tsx         # Typed form submit button
│   ├── contact-section.tsx       # Validated contact form (Web3Forms) + modal
│   ├── description-section.tsx   # Scroll-linked blur reveal statement
│   ├── desktop-only.tsx          # Desktop-first viewport guard
│   ├── footer.tsx                # Frosted glass footer + navigation links
│   ├── foto-ulat.tsx             # Interactive canvas reveal layer for hero photo
│   ├── hero-section.tsx          # Hero entrance, parallax, and eye-tracking overlay
│   ├── jelly-store.tsx           # Spring-physics scroll velocity store
│   ├── kartu-melayang.tsx        # Floating WebGL cards canvas
│   ├── kursor-air.tsx            # Custom desktop ripple cursor
│   ├── latar-kotak.tsx           # WebGL blurred grid backdrop
│   ├── latar-riak.tsx            # WebGL ripple backdrop
│   ├── line-section.tsx          # Sticky 2D canvas lines + column wipe
│   ├── logo-3d.tsx               # Scroll-reactive 3D logo display
│   ├── main-section.tsx          # Primary visual section wrapper
│   ├── motion-blur.tsx           # Scroll-only SVG motion blur controller
│   ├── navbar.tsx                # Fixed adaptive mix-blend-difference header
│   ├── pricing-card.tsx          # Service package card
│   ├── pricing-section.tsx       # Pricing/packages layout
│   ├── riak.ts                   # Shared WebGL ripple shader utility
│   ├── ruang-kartu.tsx           # Transition surface wrapper
│   ├── rubber-card.tsx           # Scroll-reactive elastic card
│   ├── rubber-wrapper.tsx        # Elastic wrapper controller
│   ├── selected-work.tsx         # WebGL featured project carousel
│   ├── service-section.tsx       # WebGL service showcase + curtain transition
│   ├── smooth-scroll.tsx         # Lenis + GSAP ticker integration
│   └── tulisan-service.tsx       # Scroll-linked SVG handwriting stroke reveal
├── data/
│   ├── information.ts            # Brand identity, role, services, and social links
│   ├── pricing.ts                # Service packages and project exclusions
│   └── work.ts                   # Featured project entries and asset paths
├── public/
│   ├── assets/                   # Brand marks, audio, hero, work, about & contact media
│   └── fonts/cmu-serif/          # Local CMU Serif font files (regular & italic)
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind CSS v4 theme tokens & keyframe rules
│   │   ├── layout.tsx            # Root layout, font loaders, and SEO metadata
│   │   └── page.tsx              # Main landing page section composition
│   ├── components/
│   │   └── TextLoop.tsx          # Active infinite marquee ticker component
│   └── lib/
│       └── utils.ts              # Shared class-name helper utilities
├── utils/
│   └── scroll-to.ts              # Lenis-aware smooth anchor scrolling helper
├── .env.example                  # Environment variable template
├── eslint.config.mjs             # ESLint 9 + Next.js core-web-vitals config
├── next.config.mjs               # Next.js config, React Compiler & security headers
├── package.json                  # Dependencies and npm scripts
└── tsconfig.json                 # TypeScript configuration (react-jsx, bundler)
```

## Getting Started

### Prerequisites

* **Node.js** `20.x` or later (recommended for Next.js 16)
* **npm** `10.x` or later

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and supply your Web3Forms access key:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_WEB3FORMS_KEY=your_web3forms_access_key_here
```

> Never commit `.env.local` or secret keys to version control. The repository `.gitignore` already excludes `.env*` files.

### 3. Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Available Scripts

| Command | Description |
| ----- | ----- |
| `npm run dev` | Starts the local Next.js development server. |
| `npx tsc --noEmit` | Runs TypeScript static type checking across the entire project. |
| `npm run lint` | Runs ESLint with `eslint-config-next/core-web-vitals`. |
| `npm run build` | Builds the optimized production bundle. |
| `npm run start` | Serves the production build locally. |

## Configuration & Content Management

All editable site content is centralized in `data/`:

* **Identity & Contacts:** `data/information.ts` (`name`, `role`, `services`, `github`, `whatsapp`, `email`, `instagram`, `country`).
* **Featured Work:** `data/work.ts` (`LogByte`, `Satyavrata Company Profile`, `Violation Reporting`, `UMKM Lodaya`).
* **Service Packages:** `data/pricing.ts` (`pricingPlans`, `projectExclusions`).
* **SEO Metadata:** `src/app/layout.tsx` (`export const metadata`).

### Asset Replacement Guidelines

Keep filenames **strictly lowercase** (Linux/Vercel production servers are case-sensitive):

* Hero visuals: `public/assets/munif-chrome.webp` & `public/assets/munif.png` (**1500 × 2000 px**, RGBA transparent PNG/WEBP, bottom-aligned subject) — or update the `src` paths and `MATA` coordinates in `components/hero-section.tsx`.
* Button audio: `public/assets/button.mp3` (lowercase `.mp3`).
* Project cards & backdrops: `public/assets/work/4.webp`–`7.webp` and `public/assets/work/bg/4.webp`–`7.webp`.
* Supporting galleries: `public/assets/about/1.webp`–`4.webp` and `public/assets/contact/1.webp`–`10.webp`.

## Security & Production Hardening

* **HTTP Security Headers** (`next.config.mjs`):
  * `X-Frame-Options: DENY`
  * `X-Content-Type-Options: nosniff`
  * `Referrer-Policy: strict-origin-when-cross-origin`
  * `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  * `poweredByHeader: false`
* **External Links:** All `target="_blank"` anchors include `rel="noopener noreferrer"`.
* **Environment Guards:** `components/contact-section.tsx` verifies `NEXT_PUBLIC_WEB3FORMS_KEY` before dispatching form requests.
* **SSR Safety:** Client-only portal mounts (`components/navbar.tsx`) and `window.lenis` access (`utils/scroll-to.ts`, `components/smooth-scroll.tsx`) are guarded for safe server rendering and strict TypeScript compilation.

## Deployment (Vercel)

1. Push this repository to GitHub (ensure `.env.local` is not tracked).
2. Import the repository into **Vercel** and keep the default Next.js preset (`npm run build`).
3. Add `NEXT_PUBLIC_WEB3FORMS_KEY` under **Project Settings → Environment Variables**.
4. Verify a clean local run before every release:

   ```bash
   npx tsc --noEmit && npm run lint && npm run build
   ```

## Contact

* **Brand:** NanDev (Mahfudin Adnan)
* **GitHub:** [github.com/AdnNyx](https://github.com/AdnNyx)
* **Email:** mahfudinadnan@gmail.com
* **WhatsApp:** +62 857-1225-2494
* **Instagram:** @adn_nyx

## License

This project is maintained privately for **NanDev**. All rights reserved unless otherwise specified by the repository owner.
