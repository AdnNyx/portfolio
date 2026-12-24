"use client";
import { useEffect } from "react";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { handleSmoothScroll } from "../utils/scroll-to";

import { initButtonSound, playButtonSound } from "./button-sound";

export default function Button1({ href, text, className = "" }) {
  useEffect(() => {
    initButtonSound();
  }, []);

  return (
    <Link
      href={href}
      onPointerEnter={playButtonSound}
      onPointerLeave={playButtonSound}
      /* ...sisanya tetap sama */
      onClick={(e) => {
        handleSmoothScroll(e, href);
      }}
      className={`group flex justify-center text-sm lg:text-base items-center gap-4 h-fit px-2 py-2 bg-primary  text-second3 transition-color duration-300 rounded-full w-fit ${className}`}
    >
      {/* Rolling text per character */}
      <span className="flex overflow-hidden h-5">
        {Array.from<string>(text).map((char, i) => (
          <span
            key={`${char}-${i}`}
            className="relative block h-5 overflow-hidden"
          >
            <span
              className="flex flex-col transition-transform duration-300 ease-in-out group-hover:-translate-y-5"
              style={{
                transitionDelay: `${i * 10}ms`,
              }}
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

      {/* Icon */}
      <FiArrowUpRight
        size={20}
        className="shrink-0 bg-second3 text-primary rounded-full transition-transform duration-300 group-hover:-rotate-50"
      />
    </Link>
  );
}
