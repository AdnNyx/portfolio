import Button3 from "./button-3";

// ===== ATUR DI SINI =====
const KOLOM = 4;
const BARIS = 6;

const persen = (jumlah) =>
  Array.from({ length: jumlah + 1 }, (_, i) => `${(i / jumlah) * 100}%`);

function LatarGrid() {
  const x = persen(KOLOM);
  const y = persen(BARIS);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-6 md:inset-9"
    >
      {/* garis vertikal */}
      {x.map((left) => (
        <span
          key={left}
          className="absolute inset-y-0 border-l border-dashed border-primary/20"
          style={{ left }}
        />
      ))}

      {/* garis horizontal */}
      {y.map((top) => (
        <span
          key={top}
          className="absolute inset-x-0 border-t border-dashed border-primary/20"
          style={{ top }}
        />
      ))}

      {/* plus di tiap sudut */}
      {x.map((left) =>
        y.map((top) => (
          <span
            key={`${left}-${top}`}
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2"
            style={{ left, top }}
          >
            <span className="absolute left-0 top-1/2 h-px w-full bg-primary/60" />
            <span className="absolute left-1/2 top-0 h-full w-px bg-primary/60" />
          </span>
        )),
      )}
    </div>
  );
}

export default function AboutSection() {
  return (
    <section className="relative h-dvh w-full overflow-hidden">
      <LatarGrid />
      <div className="absolute left-1/2 top-1/2 z-10 flex w-[calc(100%-4rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-8 mix-blend-difference p-8 backdrop-blur-md">
        {" "}
        <h2 className="text-4xl font-poppins font-light  text-second3">
          About <span className="font-aston">Me</span>
        </h2>
        <p className="text-lg md:text-3xl font-poppins font-light text-justify  text-second3">
          I'm an independent web developer and AI/ML engineer who turns ideas
          into practical digital systems. I work across modern web development
          and applied artificial intelligence to build products that are fast,
          intuitive, and grounded in real-world needs.
        </p>
        <Button3
          text="Let's Connect"
          href="#contact"
          className="text-second3"
        />
      </div>
    </section>
  );
}
