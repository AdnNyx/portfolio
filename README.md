<div align="center">

# NanDev Portfolio — Editorial-Modern Web & AI Showcase

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.3.7-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2.8-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/GSAP-3.15-88CE02?style=flat-square&logo=greensock&logoColor=black" alt="GSAP" />
  <img src="https://img.shields.io/badge/Lenis-1.3-111111?style=flat-square" alt="Lenis" />
  <img src="https://img.shields.io/badge/Graphics-WebGL_%2F_OGL-7C3AED?style=flat-square&logo=webgl&logoColor=white" alt="WebGL" />
</p>

**NanDev Portfolio** is an interactive, editorial-modern portfolio and service showcase built for **NanDev (Mahfudin Adnan)** — **Web Developer & AI/ML Engineer**. Engineered with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, it combines scroll-driven storytelling, custom **WebGL** shaders, and production-ready deployment hygiene.

Demo: [nandev.my.id](https://nandev.my.id) *(update with your active production domain)*

---

</div>

## Table of Contents

- [1. Application Architecture & Render Flow](#1-application-architecture--render-flow)
- [2. Page Sections & Featured Projects](#2-page-sections--featured-projects)
- [3. Animation Systems, WebGL & Performance Optimization](#3-animation-systems-webgl--performance-optimization)
- [4. Tech Stack & Interface Design System](#4-tech-stack--interface-design-system)
- [5. Project Directory Structure](#5-project-directory-structure)
- [6. Content & Asset Management](#6-content--asset-management)
- [7. Prerequisites & Local Installation](#7-prerequisites--local-installation)
- [8. Security & Production Deployment (Vercel)](#8-security--production-deployment-vercel)
- [9. Build Verification & NPM Scripts](#9-build-verification--npm-scripts)
- [10. Contact & License](#10-contact--license)

---

## 1. Application Architecture & Render Flow

The application follows a **Modular Component Architecture** built on the **Next.js App Router**, separating static data configuration (`data/`), interactive visual modules (`components/`), navigation utilities (`utils/`), and route composition (`src/app/`).

```text
+-----------------------------------------------------------------------------------+
|                                1. INPUT & DATA LAYER                              |
|  • data/information.ts : NanDev brand identity, role, services & social links     |
|  • data/work.ts        : Featured projects catalog & media asset paths            |
|  • data/pricing.ts     : Service packages & project scope exclusions              |
|  • User Interactions   : Scroll (Lenis), pointer movement & contact form submits  |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
|                             2. MOTION & LOGIC LAYER                               |
|  • SmoothScroll + GSAP : Lenis synchronized with ScrollTrigger & GSAP ticker      |
|  • Scroll-Linked FX    : Blur reveal, SVG stroke offset & vertical column wipe    |
|  • WebGL / Canvas 2D   : Ripple distortion, card perspective & interactive depth  |
|  • Contact Validation  : NEXT_PUBLIC_WEB3FORMS_KEY guard + input validation       |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
|                            3. PRESENTATION & OUTPUT LAYER                         |
|  • Adaptive UI         : mix-blend-difference navbar & dark-to-light transitions  |
|  • Dual-Font System    : Space Grotesk + Poppins + local CMU Serif                |
|  • Security Hardening  : HTTP Security Headers configured in next.config.mjs      |
|  • Deployment Target   : Optimized production bundle for Vercel / Node.js         |
+-----------------------------------------------------------------------------------+
```

---

## 2. Page Sections & Featured Projects

### 2.1 Main Page Flow (`src/app/page.tsx`)

| Order | Section / Component | Primary Role |
| :---: | :--- | :--- |
| 1 | `HeroSection` | Staggered grid reveal (`intro-kotak`), slide-up entrance (`intro-naik`), parallax & interactive overlay. |
| 2 | `SelectedWorkSection` | WebGL featured project showcase with ripple distortion and edge motion blur. |
| 3 | `DescriptionSection` | Value statement featuring scroll-linked blur reveal over the `LatarKotak` backdrop. |
| 4 | `GarisSection` (`line-section.tsx`) | Sticky viewport storytelling with 2D `<canvas>` curved perspective lines & column wipe. |
| 5 | `ServicesSection` | **Website** and **Artificial Intelligence** breakdown with dark-to-light theme transition. |
| 6 | `AboutSection` | **NanDev** profile set over a dashed crosshair (`+`) grid backdrop. |
| 7 | `ContactSection` | Validated contact form (Web3Forms) with direct connection links and confirmation modal. |
| 8 | `Footer` | Frosted glass footer (`backdrop-blur-sm`) with character-split hover roll CTAs. |

### 2.2 Featured Projects (`data/work.ts`)

| Project | Category | Summary |
| :--- | :--- | :--- |
| **LogByte** | Web Application | Real-time digital activity logging and monitoring platform for tracking system events and responding to incidents with clarity. |
| **Satyavrata Company Profile** | Web Design & Development | Modern, credible corporate website crafted to strengthen brand identity and build trust with business partners. |
| **Violation Reporting** | Web Application | Secure web-based violation reporting system with structured submissions, strict validation, and follow-up workflows. |
| **UMKM Lodaya** | Web Design & Development | Clean, mobile-friendly digital product catalog built to promote local MSME goods effectively. |

---

## 3. Animation Systems, WebGL & Performance Optimization

All motion systems are tuned to balance visual craft with smooth frame pacing across modern browsers:

- **Smooth Inertial Scrolling:** `Lenis` is synchronized with `GSAP ScrollTrigger` inside `components/smooth-scroll.tsx`, paired with Lenis-aware anchor navigation in `utils/scroll-to.ts`.
- **WebGL Shader Optimization:**
  - `selected-work.tsx` and `service-section.tsx` use a streamlined **7-tap** edge blur loop with zero idle blur overhead (`BLUR_DIAM = 0`) and capped `devicePixelRatio` (`dpr`).
  - `latar-kotak.tsx` renders at controlled resolution (`dpr = 1`) to preserve soft blurred grid aesthetics with minimal GPU fill-rate cost.
- **Filter & DOM Efficiency:**
  - `motion-blur.tsx` skips CPU-heavy SVG filters on the large hero photo container and halts its `requestAnimationFrame` loop when scrolling stops.
  - `description-section.tsx` animates reveals at **word level** with `force3D: true` and `will-change-transform` to prevent layout thrashing.
- **Accessibility (`prefers-reduced-motion`):** Dynamic motion effects respect operating-system reduced-motion preferences.

---

## 4. Tech Stack & Interface Design System

| Layer | Technology | Specification & Role |
| :--- | :--- | :--- |
| **Framework** | Next.js `16.3.7` (App Router) | Rendering, routing, font optimization & security headers |
| **UI Library** | React `19.2.8` + React Compiler | Modular components with `babel-plugin-react-compiler` |
| **Language** | TypeScript `5.8` | Static typing across components, data, WebGL uniforms & utilities |
| **Styling** | Tailwind CSS `4.x` | Utility-first styling, theme tokens in `globals.css` & responsive layouts |
| **Motion** | GSAP `3.15`, Lenis `1.3`, Framer Motion `13` | Scroll choreography, inertial scrolling & UI transitions |
| **Interactive Graphics** | WebGL / `ogl` & HTML5 `<canvas>` 2D | Ripple shaders, floating card perspectives & curved line renders |
| **Typography** | Space Grotesk, Poppins, CMU Serif | Modern geometric sans-serif paired with italic editorial serif accents |
| **Code Quality** | ESLint `9` (`eslint-config-next`) | Code consistency checks and `core-web-vitals` linting |

---

## 5. Project Directory Structure

```text
Portfolio/
├── components/
│   ├── about-section.tsx         # Dashed crosshair grid + NanDev profile
│   ├── animated-border.tsx       # Rotating conic-gradient highlight wrapper
│   ├── button-1.tsx              # Character-split hover roll button variants
│   ├── button-2.tsx
│   ├── button-3.tsx              # Corner-bracket CTA link/button (optional href)
│   ├── button-sound.tsx          # Interactive button audio trigger
│   ├── button-submit.tsx         # Strictly typed form submit button
│   ├── contact-section.tsx       # Validated contact form (Web3Forms) + modal
│   ├── description-section.tsx   # Scroll-linked blur reveal value statement
│   ├── desktop-only.tsx          # Desktop-first viewport guard
│   ├── footer.tsx                # Frosted glass footer & navigation links
│   ├── foto-ulat.tsx             # Interactive canvas reveal layer for hero photo
│   ├── hero-section.tsx          # Hero entrance, parallax & eye-tracking overlay
│   ├── jelly-store.tsx           # Spring-physics scroll velocity store
│   ├── kartu-melayang.tsx        # Floating WebGL cards canvas
│   ├── kursor-air.tsx            # Custom desktop ripple cursor
│   ├── latar-kotak.tsx           # WebGL blurred grid backdrop
│   ├── latar-riak.tsx            # WebGL ripple backdrop
│   ├── line-section.tsx          # 2D canvas curved lines & column wipe
│   ├── logo-3d.tsx               # Scroll-reactive 3D logo display
│   ├── main-section.tsx          # Primary visual section wrapper
│   ├── motion-blur.tsx           # Scroll-only SVG motion blur controller
│   ├── navbar.tsx                # Fixed adaptive header (mix-blend-difference)
│   ├── pricing-card.tsx          # Service package card
│   ├── pricing-section.tsx       # Collaboration packages layout
│   ├── riak.ts                   # Shared WebGL ripple shader utility
│   ├── ruang-kartu.tsx           # Dark-to-light transition surface wrapper
│   ├── rubber-card.tsx           # Scroll-reactive elastic card
│   ├── rubber-wrapper.tsx        # Elastic wrapper controller
│   ├── selected-work.tsx         # WebGL featured projects carousel
│   ├── service-section.tsx       # WebGL service showcase & curtain transition
│   ├── smooth-scroll.tsx         # Lenis + GSAP ticker integration
│   └── tulisan-service.tsx       # Scroll-linked SVG stroke-dashoffset reveal
├── data/
│   ├── information.ts            # Brand identity, role, services & social links
│   ├── pricing.ts                # Service packages & scope exclusions
│   └── work.ts                   # Featured projects & asset paths
├── public/
│   ├── assets/                   # Images, icons, logos & audio (.mp3)
│   └── fonts/cmu-serif/          # Local CMU Serif font files (regular & italic)
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind CSS v4 theme tokens & keyframes
│   │   ├── layout.tsx            # Root layout, font loaders & SEO metadata
│   │   └── page.tsx              # Main portfolio page composition
│   ├── components/
│   │   └── TextLoop.tsx          # Infinite marquee/ticker component
│   └── lib/
│       └── utils.ts              # Shared CSS class helper utilities
├── utils/
│   └── scroll-to.ts              # Lenis-aware smooth anchor scrolling helper
├── .env.example                  # Environment variable template
├── eslint.config.mjs             # ESLint 9 configuration
├── next.config.mjs               # Next.js config & HTTP security headers
├── package.json                  # Dependencies & NPM scripts
└── tsconfig.json                 # TypeScript configuration (react-jsx, bundler)
```

---

## 6. Content & Asset Management

All editable site content is centralized inside `data/`:

- **`data/information.ts`** — `name`, `role`, `services`, `github`, `email`, `instagram`, `country`.
- **`data/work.ts`** — featured projects (**LogByte**, **Satyavrata Company Profile**, **Violation Reporting**, **UMKM Lodaya**).
- **`data/pricing.ts`** — collaboration packages and scope exclusions.
- **`src/app/layout.tsx`** — `export const metadata` for SEO and social previews.

### Asset Naming Guidelines (`public/assets/`)
Keep all filenames **strictly lowercase** (Linux/Vercel production servers are case-sensitive):

- **Hero Visuals:** `public/assets/munif-chrome.webp` & `public/assets/munif.png` — recommended **1500 × 2000 px** (**3:4** aspect ratio, **RGBA transparent**, subject bottom-aligned). If using custom filenames (e.g. `carrera-chrome.webp` & `carrera.png`), update `src` and the `MATA` coordinates in `components/hero-section.tsx`.
- **Button Audio:** `public/assets/button.mp3` (lowercase `.mp3`).
- **Project Thumbnails:** `public/assets/work/4.webp`–`7.webp` & `public/assets/work/bg/4.webp`–`7.webp`.
- **Supporting Galleries:** `public/assets/about/1.webp`–`4.webp` & `public/assets/contact/1.webp`–`10.webp`.

---

## 7. Prerequisites & Local Installation

### 7.1 Prerequisites
- **Node.js** `20.x` or later *(recommended for Next.js 16)*
- **NPM** `10.x` or later

### 7.2 Setup Steps

1. **Clone the Repository**
   ```bash
   git clone [https://github.com/AdnNyx/Portfolio.git](https://github.com/AdnNyx/Portfolio.git)
   cd Portfolio
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   Set your Web3Forms key inside `.env.local`:
   ```env
   NEXT_PUBLIC_WEB3FORMS_KEY=your_web3forms_access_key_here
   ```
   > Never commit `.env.local` or secret keys to version control. `.env*` files are already excluded in `.gitignore`.

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open **`http://localhost:3000`** in your browser.

---

## 8. Security & Production Deployment (Vercel)

### 8.1 Security Hardening
- **HTTP Security Headers (`next.config.mjs`):**
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `poweredByHeader: false`
- **Form Environment Guard:** `components/contact-section.tsx` verifies `NEXT_PUBLIC_WEB3FORMS_KEY` before sending requests to `api.web3forms.com/submit`.
- **External Link Safety:** All `target="_blank"` anchors include `rel="noopener noreferrer"`.
- **SSR & TypeScript Safety:** Client-only portals (`navbar.tsx`) and `window.lenis` access (`smooth-scroll.tsx`, `utils/scroll-to.ts`) are guarded for safe server rendering and clean production builds.

### 8.2 Deploying to Vercel
1. Push your changes to GitHub.
2. Import the repository into **Vercel** using the default **Next.js** preset (`npm run build`).
3. Add `NEXT_PUBLIC_WEB3FORMS_KEY` under **Project Settings → Environment Variables**.
4. Deploy and confirm all `.webp` images, `.mp3` audio, and contact form submissions work on the live domain.

---

## 9. Build Verification & NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local Next.js development server. |
| `npx tsc --noEmit` | Runs static TypeScript type checking across the project. |
| `npm run lint` | Runs ESLint using `eslint-config-next/core-web-vitals`. |
| `npm run build` | Builds the optimized production bundle. |
| `npm run start` | Serves the production build locally. |

Pre-release verification command:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

---

## 10. Contact & License

- **Brand:** NanDev (Mahfudin Adnan)
- **GitHub:** [github.com/AdnNyx](https://github.com/AdnNyx)
- **Email:** mahfudinadnan@gmail.com
- **Instagram:** [@adn_nyx](https://instagram.com/adn_nyx)

**License:** Privately maintained for **NanDev**. All rights reserved unless otherwise specified by the repository owner.
