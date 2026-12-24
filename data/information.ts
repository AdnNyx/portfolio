export interface SiteInformation {
  name: string;
  role: string;
  services: string[];
  github: string;
  whatsapp: string;
  email: string;
  instagram: string;
  country: string;
}

export const information: SiteInformation = {
  name: "Nan Dev",
  role: "Web Developer, AI/ML Engineer",
  services: ["Website", "Artificial Intelligence"],
  github: "AdnNyx",
  whatsapp: "+62 857-1225-2494",
  email: "mahfudinadnan@gmail.com",
  instagram: "@adn_nyx",
  country: "Indonesia",
};
