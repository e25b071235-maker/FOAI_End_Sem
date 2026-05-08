import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import Map from './components/Map';
import Charts from './components/Charts';
import News from './components/News';
import Chatbot from './components/Chatbot';
import { useTheme } from './hooks/useTheme';
import { useISSData } from './hooks/useISSData';
import { useNewsData } from './hooks/useNewsData';
import './App.css';

function App() {
  const { theme, toggleTheme } = useTheme();
  
  // ISS State
  const { issData, loading: issLoading, error: issError, refresh: refreshISS } = useISSData();
  
  // News State
  const [newsCategory, setNewsCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState(null);
  const { news, loading: newsLoading, error: newsError, refresh: refreshNews } = useNewsData(newsCategory, searchQuery);

  // Toast Notification System
  const [toasts, setToasts] = useState([]);
  
  const addToast = useCallback((message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const handleISSRefresh = () => {
    refreshISS();
    addToast("ISS location refreshed successfully");
  };

  const handleNewsRefresh = () => {
    refreshNews();
    addToast("News articles refreshed");
  };

  return (
    <div className="app-container">
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <Chatbot issData={issData} news={news} />
      
      <main className="main-content">
        <div className="grid-layout">
          <div className="iss-section">
            <Map 
              issData={issData} 
              onRefresh={handleISSRefresh} 
              loading={issLoading} 
            />
            <Charts 
              issSpeed={issData.speed} 
              news={news} 
              onSourceClick={setSelectedSource}
            />
          </div>
          
          <div style={{ gridColumn: 'span 12' }}>
            <News 
              news={selectedSource ? news.filter(n => n.source?.name === selectedSource) : news}
              loading={newsLoading}
              error={newsError}
              category={newsCategory}
              setCategory={setNewsCategory}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onRefresh={handleNewsRefresh}
              selectedSource={selectedSource}
              clearSourceFilter={() => setSelectedSource(null)}
            />
          </div>
        </div>
      </main>

      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className="toast">
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
