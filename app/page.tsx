import HeroSection from "@/components/common/hero-section";

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      
      {/* Development Status - Remove in production */}
      <div className="fixed bottom-4 right-4">
      </div>
    </div>
  );
}
