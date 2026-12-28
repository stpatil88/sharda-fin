import dynamic from 'next/dynamic';
import Layout from '../components/Layout';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import Testimonials from '../components/Testimonials';
import MarketNews from '../components/MarketNews';
import MarketGallery from '../components/MarketGallery';

// Reads saved preferences and draws charts, so it only renders in the browser
const Terminal = dynamic(() => import('../components/terminal/Terminal'), {
  ssr: false,
  loading: () => <p className="p-6 text-gray-600">Loading market terminal…</p>,
});

export default function Home() {
  return (
    <Layout
      title="Sharada Financial Services | Market News, Demat Account, Financial Services"
      description="Explore Indian market news, demat account guidance, and financial services from Sharada Financial Services to support smarter investing."
      canonicalPath="/"
    >
      <div className="tb pt-16">
        <Terminal />
      </div>
      <MarketGallery />
      <Hero />
      <About />
      <Services />
      <Testimonials />
      <MarketNews />
    </Layout>
  );
}
