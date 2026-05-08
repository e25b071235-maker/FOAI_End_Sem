import { useState, useEffect, useCallback } from 'react';
import { getCache, setCache } from '../utils/storage';

const API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const BASE_URL = 'https://gnews.io/api/v4';

export const useNewsData = (category = 'general', searchQuery = '') => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    
    // Create a unique cache key based on params
    const cacheKey = `news_${category}_${searchQuery}`;
    
    if (!forceRefresh) {
      const cachedData = getCache(cacheKey);
      if (cachedData) {
        setNews(cachedData);
        setLoading(false);
        return;
      }
    }

    try {
      if (!API_KEY) {
        throw new Error("News API Key missing in .env");
      }

      let url = '';
      if (searchQuery) {
        url = `${BASE_URL}/search?q=${encodeURIComponent(searchQuery)}&lang=en&country=us&max=10&apikey=${API_KEY}`;
      } else {
        url = `${BASE_URL}/top-headlines?category=${category}&lang=en&country=us&max=10&apikey=${API_KEY}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.articles) {
        // GNews uses 'image' instead of 'urlToImage' used by NewsAPI
        const articles = data.articles.filter(a => a.title && a.url).map(a => ({
          ...a,
          urlToImage: a.image // Map image to urlToImage for our News component
        })).slice(0, 5); // Take top 5
        
        setNews(articles);
        setCache(cacheKey, articles, 15); // Cache for 15 minutes
        setError(null);
      } else {
        // Fallback for demo if NewsAPI key is invalid or CORS blocked in production
        console.warn("News API Error:", data.errors || data.message);
        throw new Error(data.errors ? data.errors[0] : (data.message || "Failed to fetch news"));
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Network error or CORS issue with News API");
      
      // Load fallback space news if the primary API fails (often happens with NewsAPI on Vercel free tier)
      try {
        const fbRes = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=5');
        const fbData = await fbRes.json();
        const formattedFallback = fbData.results.map(item => ({
          title: item.title,
          source: { name: item.news_site },
          author: 'Spaceflight News',
          publishedAt: item.published_at,
          urlToImage: item.image_url,
          description: item.summary,
          url: item.url
        }));
        setNews(formattedFallback);
        setError("Using fallback Space News API due to NewsAPI restriction.");
      } catch (fbErr) {
        // Double failure
      }
    } finally {
      setLoading(false);
    }
  }, [category, searchQuery]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return { news, loading, error, refresh: () => fetchNews(true) };
};
