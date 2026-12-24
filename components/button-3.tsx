"use client";
import Link from "next/link";
import { twMerge } from "tailwind-merge";
import { handleSmoothScroll } from "../utils/scroll-to";

// ada href = link, ga ada href = tombol biasa (bisa buat submit)
export default function Button3({ href, text, className = "", ...props }: { href?: string; text: string; className?: string; [key: string]: any }) {
  const gaya = twMerge(
    "group relative flex justify-center items-center gap-4 h-fit px-4 py-2 text-second3 transition-colors duration-300 w-fit font-normal cursor-pointer disabled:cursor-wait disabled:opacity-50",
    className,
  );

  const isi = (
    <>
      {/* Corner Frame */}
      <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-current pointer-events-none" />
      <span className="absolute top-0 right-0 w-3 h-3 border-t border-r border-current pointer-events-none" />
      <span className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-current pointer-events-none" />
      <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-current pointer-events-none" />

      {/* Rolling Text */}
      <span className="flex overflow-hidden h-5">
        {Array.from<string>(text).map((char, i) => (
          <span
            key={`${char}-${i}`}
            className="relative block h-5 overflow-hidden"
          >
            <span
              className="flex flex-col transition-transform duration-300 ease-in-out group-hover:-translate-y-5"
              style={{ transitionDelay: `${i * 10}ms` }}
            >
              <span className="block h-5 leading-5 whitespace-pre">
                {char === " " ? "\u00A0" : char}
              </span>
              <span
                aria-hidden="true"
                className="block h-5 leading-5 whitespace-pre"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            </span>
          </span>
        ))}
      </span>
    </>
  );

  if (!href) {
    return (
      <button type="button" className={gaya} {...props}>
        {isi}
      </button>
    );
  }

  return (
    <Link
      href={href}
      onClick={(e) => handleSmoothScroll(e, href)}
      className={gaya}
      {...props}
    >
      {isi}
    </Link>
  );
}
