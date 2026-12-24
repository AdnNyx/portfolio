"use client";

import { useState } from "react";
import Link from "next/link";
import { information } from "../data/information";
import Button3 from "./button-3";
import KartuMelayang from "./kartu-melayang";

const FOTO_CONTACT = Array.from(
  { length: 10 },
  (_, i) => `/assets/contact/${i + 1}.webp`,
);
// grid putus-putus + tanda plus, sama kayak About
const KOLOM = 4;
const BARIS = 6;
const persen = (n) =>
  Array.from({ length: n + 1 }, (_, i) => `${(i / n) * 100}%`);

function LatarGrid() {
  const x = persen(KOLOM);
  const y = persen(BARIS);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-6 md:inset-9"
    >
      {x.map((left) => (
        <span
          key={left}
          className="absolute inset-y-0 border-l border-dashed border-primary/20"
          style={{ left }}
        />
      ))}
      {y.map((top) => (
        <span
          key={top}
          className="absolute inset-x-0 border-t border-dashed border-primary/20"
          style={{ top }}
        />
      ))}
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

const KOSONG = {
  name: "",
  email: "",
  country: "",
  phone: "",
  projectType: "",
  pages: "",
  budget: "",
  preferredResponse: "",
  message: "",
};

// [name, label, type, placeholder, wajib]
const ISIAN: [string, string, string, string, boolean][] = [
  ["name", "Name", "text", "John Doe", true],
  ["email", "Email", "email", "john@example.com", true],
  ["country", "Country", "text", "Indonesia", true],
  ["phone", "Phone", "tel", "+62 8xx xxxx xxxx", false],
];

const sama = (daftar) => daftar.map((v) => [v, v]);

// [name, label, pilihan [value, tulisan], wajib]
const PILIHAN = [
  [
    "projectType",
    "Project type",
    sama(["Landing Page", "Business Website", "Custom Web Application"]),
    false,
  ],
  [
    "pages",
    "Number of pages",
    sama(["1 – 3", "4 – 6", "7 – 10", "10+", "Not sure yet"]),
    false,
  ],
  [
    "budget",
    "Budget range",
    [
      ["199 - 499", "$199 – $499"],
      ["500 - 750", "$500 – $750"],
      ["750 ke atas", "Above $750"],
    ],
    true,
  ],
  [
    "preferredResponse",
    "Preferred response",
    sama(["Email", "WhatsApp"]),
    true,
  ],
];

const GARIS =
  "w-full rounded-none border-b border-primary/25 bg-transparent py-2 text-base text-primary placeholder:text-primary/30 transition-colors focus:border-primary focus:outline-none";

export default function ContactSection() {
  const [formData, setFormData] = useState(KOSONG);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const kontak = [
    [
      "WhatsApp",
      information.whatsapp,
      `https://wa.me/${information.whatsapp.replace(/[^0-9]/g, "")}`,
    ],
    ["Email", information.email, `mailto:${information.email}`],
    [
      "Instagram",
      information.instagram,
      `https://instagram.com/${information.instagram.replace("@", "")}`,
    ],
  ];

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!accessKey) {
      alert("Contact form is not configured yet. Please contact directly via Email or WhatsApp.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `New Project Inquiry from ${formData.name} (${formData.projectType})`,
          from_name: formData.name,
          ...formData,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setIsModalOpen(true);
        setFormData(KOSONG);
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch {
      alert("Error sending message. Check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative min-h-dvh w-full overflow-hidden font-poppins font-light text-primary"
    >
      <LatarGrid />
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-10 p-8 backdrop-blur-sm">
        {" "}
        <h2 className="text-center text-4xl">
          Let&apos;s <span className="font-aston">Connect</span>
        </h2>
        <p className="text-center text-lg md:text-2xl">
          Let me know how I can help bring your idea to life.
        </p>
        <form
          onSubmit={handleSubmit}
          className="grid w-full grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2"
        >
          {ISIAN.map(([name, label, type, placeholder, wajib]) => (
            <label key={name} className="flex flex-col text-sm">
              {label}
              {wajib && " *"}
              <input
                type={type}
                name={name}
                required={wajib}
                placeholder={placeholder}
                value={formData[name]}
                onChange={handleChange}
                className={GARIS}
              />
            </label>
          ))}
          {PILIHAN.map(([name, label, opsi, wajib]) => (
            <label key={name} className="flex flex-col text-sm">
              {label}
              {wajib && " *"}
              <select
                name={name}
                required={wajib}
                value={formData[name]}
                onChange={handleChange}
                className={`${GARIS} cursor-pointer`}
              >
                <option value="" disabled>
                  Select...
                </option>
                {opsi.map(([value, teks]) => (
                  <option key={value} value={value}>
                    {teks}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label className="flex flex-col text-sm md:col-span-2">
            What do you need help with?
            <textarea
              name="message"
              rows={3}
              placeholder="Tell me a bit about your project goals..."
              value={formData.message}
              onChange={handleChange}
              className={`${GARIS} resize-none`}
            />
          </label>
          <div className="flex justify-center md:col-span-2">
            <Button3
              type="submit"
              disabled={isSubmitting}
              text={isSubmitting ? "Sending..." : "Send Message"}
              className="text-primary"
            />
          </div>
        </form>
        <ul className="flex w-full flex-col items-center gap-3 border-t border-primary/20 pt-8 text-sm md:flex-row md:justify-between">
          {kontak.map(([nama, nilai, href]) => (
            <li key={nama}>
              <Link
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${nama}: ${nilai}`}
                className="underline-offset-4 hover:underline"
              >
                {nilai}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-primary/60">
          {information.country} · Working globally
        </p>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/30 px-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            className="flex w-full max-w-md flex-col items-center gap-5 border border-primary/20 bg-second3 p-8 text-center"
          >
            <h3 className="text-3xl">
              Message <span className="font-aston">Sent</span>
            </h3>
            <p className="text-sm">
              Thank you for reaching out. I have received your project details
              and will get back to you soon.
            </p>
            <Button3
              text="Got it, thanks!"
              onClick={() => setIsModalOpen(false)}
              className="text-primary"
            />
          </div>
        </div>
      )}
    </section>
  );
}
