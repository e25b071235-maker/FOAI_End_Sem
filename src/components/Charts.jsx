import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { BarChart3, PieChart } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Charts = ({ issSpeed, news, onSourceClick }) => {
  const [speedHistory, setSpeedHistory] = useState([]);

  useEffect(() => {
    if (issSpeed > 0) {
      setSpeedHistory(prev => {
        const newHist = [...prev, { time: new Date().toLocaleTimeString(), speed: issSpeed }];
        return newHist.slice(-30); // Keep last 30
      });
    }
  }, [issSpeed]);

  const lineData = {
    labels: speedHistory.map(d => d.time),
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data: speedHistory.map(d => d.speed),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
    },
    scales: {
      y: { min: 27000, max: 28000 } // ISS typical speed is around 27,600 km/h
    }
  };

  // News Distribution Data
  // In a real app with many articles, we'd group by category.
  // Since we fetch by category or use fallback, we can group by source name.
  const sources = {};
  news.forEach(article => {
    const sourceName = article.source?.name || 'Unknown';
    sources[sourceName] = (sources[sourceName] || 0) + 1;
  });

  const pieData = {
    labels: Object.keys(sources),
    datasets: [
      {
        label: 'Articles',
        data: Object.values(sources),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
    },
    onClick: (event, elements) => {
      if (elements.length > 0 && onSourceClick) {
        const dataIndex = elements[0].index;
        const sourceName = pieData.labels[dataIndex];
        onSourceClick(sourceName);
      }
    },
    cursor: 'pointer'
  };

  return (
    <div className="charts-section" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="card" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
        <div className="section-title">
          <BarChart3 size={24} color="var(--accent-primary)" />
          <h3>ISS Speed Trend</h3>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          {speedHistory.length > 0 ? (
            <Line data={lineData} options={lineOptions} />
          ) : (
            <div className="skeleton" style={{ height: '100%' }}></div>
          )}
        </div>
      </div>

      <div className="card" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
        <div className="section-title">
          <PieChart size={24} color="var(--accent-primary)" />
          <h3>News Sources</h3>
        </div>
        <div style={{ flex: 1, minHeight: 0, paddingBottom: '1rem' }}>
          {news.length > 0 ? (
            <Doughnut data={pieData} options={pieOptions} />
          ) : (
            <div className="skeleton" style={{ height: '100%', borderRadius: '50%' }}></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Charts;
