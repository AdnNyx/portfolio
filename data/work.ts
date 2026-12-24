export interface WorkItem {
  name: string;
  description: string;
  type: string;
  src: string;
  src2: string;
}

export const work: WorkItem[] = [
  {
    name: "LogByte",
    description:
      "A real-time digital activity logging and monitoring platform designed to help teams track system events, inspect logs, and respond faster with clarity.",
    type: "web application",
    src: "/assets/work/5.webp",
    src2: "/assets/work/bg/5.webp",
  },
  {
    name: "Satyavrata Company Profile",
    description:
      "A modern, credible company profile website crafted to strengthen brand identity, showcase core services, and build lasting trust with business partners.",
    type: "web design & development",
    src: "/assets/work/6.webp",
    src2: "/assets/work/bg/6.webp",
  },
  {
    name: "Violation Reporting",
    description:
      "A secure web-based violation reporting system enabling structured submissions, strict input validation, and streamlined follow-up workflows.",
    type: "web application",
    src: "/assets/work/7.webp",
    src2: "/assets/work/bg/7.webp",
  },
  {
    name: "UMKM Lodaya",
    description:
      "A clean digital product catalog built to promote local MSME goods with an accessible, mobile-friendly browsing experience and clear ordering paths.",
    type: "web design & development",
    src: "/assets/work/4.webp",
    src2: "/assets/work/bg/4.webp",
  },
];
