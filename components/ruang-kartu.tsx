import KartuMelayang from "./kartu-melayang";

// satu "ruangan": kartunya nempel di layar, section-nya lewat di atasnya
export default function RuangKartu({ children }) {
  return (
    // id="about" dipakai service buat clipPath, jadi taruh di sini
    <div id="about" className="relative z-30 -mt-[100dvh] w-full bg-second3">
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <KartuMelayang />
      </div>
      <div className="relative -mt-[100dvh]">{children}</div>
    </div>
  );
}
