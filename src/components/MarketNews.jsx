import { useEffect, useState } from 'react';
import { newsAPI } from '../utils/api';
import { Share2, ExternalLink, RefreshCw } from 'lucide-react';

export default function MarketNews() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async (options) => {
    try {
      setLoading(true);
      setNews(await newsAPI.getMarketNews(10, options));
    } catch (error) {
      console.error('Error loading market news data:', error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const refreshInterval = setInterval(loadData, 600000);
    return () => clearInterval(refreshInterval);
  }, []);

  const shareToWhatsApp = (text, url = '') => {
    const shareText = `${text} ${url}`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(whatsappUrl, '_blank');
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (loading) {
    return (
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-8 h-8 text-primary-600 animate-spin" />
            <span className="ml-2 text-gray-600">Loading market data...</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Market News & Research Hub
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Stay updated with the latest market movements, news, and expert analysis
            to make informed investment decisions.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-gray-900">Latest News</h3>
            <button
              onClick={() => loadData({ force: true })}
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors duration-200"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="text-sm">Refresh</span>
            </button>
          </div>

          <div className="space-y-4">
            {news.length === 0 && (
              <div className="card text-center text-gray-500 text-sm py-10">No news available right now. Try Refresh.</div>
            )}
            {news.map((article) => (
              <div key={article.id} className="card hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-primary-100 text-primary-600 text-xs font-medium rounded">
                        {article.category}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatTime(article.publishedAt)}
                      </span>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">
                      {article.titleEn || '—'}
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Source: {article.source}</span>
                      <button
                        onClick={() =>
                          shareToWhatsApp(article.titleEn || '', article.url || window.location.href)
                        }
                        className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 transition-colors duration-200"
                      >
                        <Share2 className="w-4 h-4" />
                        <span className="text-sm">Share</span>
                      </button>
                    </div>
                    {article.url ? (
                      <div className="mt-2">
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-primary-600 hover:text-primary-700 text-sm"
                        >
                          Read more
                          <ExternalLink className="w-4 h-4 ml-1" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
