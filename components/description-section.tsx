"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TextLoop from "../src/components/TextLoop";
import { information } from "../data/information";
import LatarRiak from "./latar-riak";
import LatarKotak from "./latar-kotak";

gsap.registerPlugin(ScrollTrigger);

// { aston: "..." } = kata yang di-highlight
const contentItems = [
  `${information.name} builds modern `,
  { aston: "Websites" },
  " and practical ",
  { aston: "Artificial Intelligence" },
  " solutions that help businesses strengthen ",
  { aston: "Credibility" },
  " and scale with clarity.",
];
const KOTAK_PUTIH = [
  { baris: 2, kolom: 3 },
  { baris: 3, kolom: 6 },
  { baris: 4, kolom: 1 },
  { baris: 4, kolom: 4 },
];

function splitText(text) {
  return text.split(/(\s+)/).map((word, index) => {
    if (/^\s+$/.test(word)) {
      return word;
    }

    return (
      <span key={index} className="inline-block whitespace-nowrap">
        {Array.from<string>(word).map((char, charIndex) => (
          <span key={charIndex} className="reveal-char inline-block">
            {char}
          </span>
        ))}
      </span>
    );
  });
}

export default function DescriptionSection() {
  const sectionRef = useRef(null);
  const textRef = useRef(null);

  // State buat ngatur ukuran text loop responsif (Mobile vs Desktop)
  const [loopSize, setLoopSize] = useState({ fontSize: 72, ribbonWidth: 96 });

  useLayoutEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setLoopSize({ fontSize: 72, ribbonWidth: 96 });
      } else {
        setLoopSize({ fontSize: 36, ribbonWidth: 56 });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray(
        ".reveal-char, .reveal-loop",
        sectionRef.current,
      );

      gsap.set(targets, { opacity: 0, y: 20, filter: "blur(15px)" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "top 10%",
          scrub: true,
        },
      });

      tl.to(targets, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.05,
        stagger: {
          each: 0.002,
        },
        ease: "none",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      className="relative grid h-[100dvh] w-full grid-cols-1 lg:grid-cols-3 grid-rows-3 items-center overflow-hidden"
    >
      <div
        ref={textRef}
        className="z-20 col-start-1 col-end-1 lg:col-end-4 row-start-2 row-end-3 px-4 lg:px-32 flex items-center justify-center mix-blend-difference"
      >
        <p className="text-center text-3xl lg:text-5xl font-poppins font-light text-second3 leading-snug lg:leading-snug">
          {contentItems.map((item, index) => {
            if (typeof item === "string") {
              return <span key={index}>{splitText(item)}</span>;
            }

            // ga dipecah per huruf, biar sambungan font aston ga putus
            return (
              <span
                key={index}
                className="reveal-char inline-block px-2 font-aston leading-[0.6] "
              >
                {item.aston}
              </span>
            );
          })}
        </p>
      </div>
      <LatarKotak />
    </div>
  );
}
