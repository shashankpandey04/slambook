import HeroSection from '@/components/HeroSection';
import FeatureGrid from '@/components/FeatureGrid';
import HowItWorks from '@/components/HowItWorks';
import CreateBookForm from '@/components/CreateBookForm';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="flex flex-col">
      <HeroSection />
      <FeatureGrid />
      <HowItWorks />
      <CreateBookForm />
      <Footer />
    </main>
  );
}