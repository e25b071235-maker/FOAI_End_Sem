import React, { useState } from 'react';
import { Newspaper, Search, RefreshCw, ExternalLink } from 'lucide-react';

const CATEGORIES = ['general', 'science', 'technology', 'business'];

const News = ({ news, loading, error, category, setCategory, searchQuery, setSearchQuery, onRefresh, selectedSource, clearSourceFilter }) => {
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const sortedNews = [...news].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    } else {
      const sourceA = a.source?.name || '';
      const sourceB = b.source?.name || '';
      return sourceA.localeCompare(sourceB);
    }
  });

  return (
    <div className="card news-section" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="section-title" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Newspaper size={24} color="var(--accent-primary)" />
          <h2>Latest News</h2>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '0.5rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="Search news..." 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)'
              }}
            />
            <button type="submit" className="btn-icon" title="Search">
              <Search size={18} />
            </button>
          </form>
          <button 
            className="btn-icon" 
            onClick={onRefresh}
            disabled={loading}
            title="Refresh news"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setSearchQuery('');
              setSearchInput('');
            }}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '2rem',
              border: '1px solid var(--border-color)',
              background: category === cat ? 'var(--accent-primary)' : 'var(--bg-primary)',
              color: category === cat ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              textTransform: 'capitalize',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {selectedSource && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '0.5rem', alignSelf: 'flex-start', border: '1px solid var(--accent-primary)' }}>
          <span style={{ fontSize: '0.9rem' }}>Showing Source: <strong>{selectedSource}</strong></span>
          <button onClick={clearSourceFilter} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>&times;</span>
          </button>
        </div>
      )}

      {error ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '0.5rem', marginBottom: '1rem' }}>
          <span>{error}</span>
          <button 
            onClick={onRefresh}
            className="btn-primary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
          >
            Retry
          </button>
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', flex: 1 }}>
        {loading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '300px', borderRadius: '0.5rem' }}></div>
          ))
        ) : sortedNews.length > 0 ? (
          sortedNews.map((article, idx) => (
            <div key={idx} style={{ 
              border: '1px solid var(--border-color)', 
              borderRadius: '0.75rem', 
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              background: 'var(--bg-primary)'
            }}>
              {article.urlToImage && (
                <img 
                  src={article.urlToImage} 
                  alt={article.title} 
                  style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <span className="badge" style={{ alignSelf: 'flex-start', marginBottom: '0.5rem' }}>
                  {article.source?.name || 'News'}
                </span>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {article.title}
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {article.description || 'No description available.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </span>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                  >
                    Read More <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No articles found for "{searchQuery || category}".
          </div>
        )}
      </div>
    </div>
  );
};

export default News;
