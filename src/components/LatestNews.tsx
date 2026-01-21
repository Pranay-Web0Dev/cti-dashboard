import { useEffect, useState } from 'react';
import { ExternalLink, Newspaper } from 'lucide-react';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
}

export function LatestNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const RSS_URL = 'https://feeds.feedburner.com/TheHackersNews';
      const response = await fetch(
        `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
          RSS_URL
        )}`
      );

      const data = await response.json();

      if (data?.items) {
        setNews(data.items.slice(0, 6)); // show top 6 news
      }
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 h-full">
      <div className="flex items-center space-x-2 mb-4">
        <Newspaper className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-bold text-white">
          Latest Cybersecurity News
        </h3>
      </div>

      {loading ? (
        <p className="text-slate-400 text-sm">Loading news...</p>
      ) : (
        <ul className="space-y-4">
          {news.map((item, index) => (
            <li
              key={index}
              className="border-b border-slate-700 pb-3 last:border-b-0"
            >
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-blue-400 font-medium flex items-start gap-2"
              >
                <ExternalLink className="w-4 h-4 mt-1 shrink-0" />
                <span>{item.title}</span>
              </a>
              <p className="text-xs text-slate-400 mt-1">
                {new Date(item.pubDate).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
