import type { Metadata } from "next";
import { Poppins, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "../../components/navbar";
import SmoothScroll from "../../components/smooth-scroll";
import Footer from "../../components/footer";
import MotionBlur from "../../components/motion-blur";
import DesktopOnly from "./../../components/desktop-only";
import KursorAir from "../../components/kursor-air";

// Import Space Grotesk sebagai font default
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

// Import Poppins
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["200", "400", "600"],
});

// Import CMU Serif lokal
const cmuSerif = localFont({
  src: [
    {
      path: "../../public/fonts/cmu-serif/regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/cmu-serif/italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-cmu-serif",
});

export const metadata: Metadata = {
  title: "NanDev | Web Developer & AI/ML Engineer",
  description:
    "Interactive portfolio of NanDev, an independent Web Developer and AI/ML Engineer building modern websites, real-time systems, and applied AI solutions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`
        ${spaceGrotesk.variable}
        ${poppins.variable}
        ${cmuSerif.variable}
        h-full
        antialiased
      `}
    >
      <body className="min-h-full flex flex-col bg-primary text-white">
        {" "}
        <DesktopOnly>
          <KursorAir />
          <MotionBlur /> <Navbar></Navbar>
          {/* 'overflow-x-hidden' is set on main to prevent horizontal overflow without breaking window scroll */}
          <main className="flex-1  z-0">
            <SmoothScroll>{children}</SmoothScroll>
          </main>
        </DesktopOnly>
      </body>
    </html>
  );
}
