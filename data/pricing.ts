export interface PricingPlan {
  id: number;
  title: string;
  price: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaHref: string;
  isCustom: boolean;
}

export const pricingPlans: PricingPlan[] = [
  {
    id: 1,
    title: "Landing Page",
    price: "$199", // dari $249 - $50
    description:
      "A focused landing page designed to showcase your offer, communicate your value, and turn visitors into potential customers.",
    features: [
      "1 custom-designed page",
      "Responsive design for desktop and mobile",
      "Clean, modern visual design",
      "Clear calls to action",
      "Basic on-page SEO",
      "Free .com domain registration (1st year)",
      "1 round of revisions",
      "7 days of post-launch bug-fix support",
    ],
    ctaText: "Get Started",
    ctaHref: "#contact",
    isCustom: false,
  },
  {
    id: 2,
    title: "Business Website",
    price: "$449", // dari $499 - $50
    description:
      "A polished, professional website designed to strengthen your online presence, showcase your services, and help your business connect with more customers.",
    features: [
      "Up to 5 custom-designed pages",
      "Responsive design for desktop, tablet, and mobile",
      "Smooth animations and interactive elements",
      "Image optimization and loading performance improvements",
      "Contact form with input validation",
      "Google Maps & social contact integration",
      "Product or service showcase gallery",
      "Technical SEO setup",
      "Free .com domain registration (1st year)",
      "2 rounds of revisions",
      "30 days of post-launch bug-fix support",
    ],
    ctaText: "Get Started",
    ctaHref: "#contact",
    isCustom: false,
  },
  {
    id: 3,
    title: "Custom Web Application",
    price: "$750", // dari $800 - $50
    description:
      "A custom-built web application designed around your business processes, helping you manage data, streamline operations, and solve specific workflow challenges.",
    features: [
      "Custom interfaces and interactive components",
      "User authentication and access control",
      "Admin dashboards and data management",
      "Validated forms and structured data input",
      "API and database integration",
      "Custom business workflows",
      "Free .com domain registration (1st year)",
      "Testing, deployment, and documentation based on project scope",
      "Post-launch support as agreed",
    ],
    ctaText: "Discuss Your Project",
    ctaHref: "#contact",
    isCustom: true,
  },
];

export const projectExclusions =
  "Hosting fees, paid third-party service/API fees, domain renewals after the first year, and ongoing maintenance are excluded unless explicitly stated in the project proposal.";
