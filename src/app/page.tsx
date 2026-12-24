import AboutSection from "../../components/about-section";
import ContactSection from "../../components/contact-section";
import DescriptionSection from "../../components/description-section";
import HeroSection from "../../components/hero-section";
import GarisSection from "../../components/line-section";
import PricingSection from "../../components/pricing-section";
import SelectedWorkSection from "../../components/selected-work";
import ServicesSection from "../../components/service-section";
import RuangKartu from "../../components/ruang-kartu";
import Footer from "../../components/footer";
export default function Home() {
  return (
    // overflow-anchor:none = matiin scroll anchoring browser biar nggak loncat
    <main className="relative w-full bg-primary [overflow-anchor:none]">
      <HeroSection />
      <SelectedWorkSection />
      <DescriptionSection />
      <GarisSection />
      <ServicesSection />
      <RuangKartu>
        <AboutSection />
        <ContactSection />
        <Footer />
      </RuangKartu>
    </main>
  );
}
