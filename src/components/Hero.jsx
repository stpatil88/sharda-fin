import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';
import { marketDataAPI } from '../utils/api';

function pickOk(result) {
  return Object.fromEntries(
    Object.entries(result || {}).filter(([, quote]) => quote?.status === 'ok')
  );
}

const formatPoints = (value) =>
  value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const signed = (value) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}`;

export default function Hero() {
  const [quotes, setQuotes] = useState(null);

  useEffect(() => {
    async function loadMarketData() {
      const result = await marketDataAPI.getAllIndexQuotes();
      // Keep the last good values if a refresh fails
      setQuotes((previous) => ({ ...previous, ...pickOk(result) }));
    }

    loadMarketData();
    const interval = setInterval(loadMarketData, 60000);
    return () => clearInterval(interval);
  }, []);

  const tickerItems = [
    { key: 'NIFTY', name: 'NIFTY 50' },
    { key: 'SENSEX', name: 'SENSEX' },
    { key: 'BANKNIFTY', name: 'BANKNIFTY' },
  ].map((item) => ({ ...item, quote: quotes?.[item.key] }));

  return (
    <section className="relative bg-primary-900 overflow-hidden">
      {/* Full-colour skyline photo, shaded so the white text stays readable */}
      <Image
        src="https://images.unsplash.com/photo-1632938716232-a634d442b763"
        alt=""
        fill
        quality={90}
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-primary-900/95 via-primary-900/75 to-primary-900/30" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                Empowering Smart
                <span className="text-accent block">Investments</span>
                <span className="block">& Financial Awareness</span>
              </h1>
              <p className="text-xl text-gray-100 leading-relaxed">
                Get live market data, expert insights, and comprehensive financial services 
                to make informed investment decisions in Indian markets.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => window.open('https://angel-one.onelink.me/Wjgr/3mc0nam3', '_blank')}
                className="btn-primary text-lg px-8 py-3 whitespace-nowrap"
              >
                Open Demat Account
              </button>
              <Link href="/learn-trading" className="btn-secondary text-lg px-8 py-3 whitespace-nowrap inline-block text-center">
                Learn About Trading
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-white">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-accent" />
                <span>Live Market Data</span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-accent" />
                <span>Expert Analysis</span>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-accent" />
                <span>Financial Services</span>
              </div>
            </div>
          </div>

          {/* Right Content - Live Ticker */}
          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Market Updates</h3>
              <div className="space-y-3">
                {tickerItems.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-900">{item.name}</span>
                    <div className="text-right">
                      {item.quote ? (
                        <>
                          <div className="font-semibold text-gray-900">
                            {formatPoints(item.quote.price)}
                          </div>
                          <div className={`text-sm flex items-center justify-end ${
                            item.quote.change >= 0 ? 'text-financial-green' : 'text-financial-red'
                          }`}>
                            {item.quote.change >= 0 ? (
                              <TrendingUp className="w-4 h-4 mr-1" />
                            ) : (
                              <TrendingDown className="w-4 h-4 mr-1" />
                            )}
                            {signed(item.quote.change)} ({signed(item.quote.changePercent)}%)
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-gray-500">
                          {quotes ? 'Unavailable' : 'Loading...'}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { title: 'Market Analysis', text: 'Get insights', href: '/market-news' },
                  { title: 'Calculators', text: 'Plan investments', href: '/services#calculators' },
                  { title: 'Learn', text: 'Trading basics', href: '/learn-trading' },
                  { title: 'Support', text: 'Get help', href: '/contact' },
                ].map((action) => (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="block text-center p-3 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors duration-200"
                  >
                    <div className="text-primary-700 font-medium">{action.title}</div>
                    <div className="text-sm text-gray-600">{action.text}</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
