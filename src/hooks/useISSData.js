import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateHaversineDistance, calculateSpeed } from '../utils/haversine';

export const useISSData = () => {
  const [issData, setIssData] = useState({
    latitude: 0,
    longitude: 0,
    speed: 0,
    locationName: 'Loading...',
    path: [], // Last 15 positions [lat, lng]
    people: [],
    totalPeople: 0,
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastPosition = useRef(null);
  
  const fetchISSLocation = useCallback(async () => {
    try {
      const proxyUrl = `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent('http://api.open-notify.org/iss-now.json')}`;
      const response = await fetch(proxyUrl);
      const data = await response.json();
      
      if (data.message === 'success') {
        const lat = parseFloat(data.iss_position.latitude);
        const lng = parseFloat(data.iss_position.longitude);
        const timestamp = data.timestamp;
        
        let speed = 0;
        
        if (lastPosition.current) {
          const dist = calculateHaversineDistance(
            lastPosition.current.lat, 
            lastPosition.current.lng, 
            lat, 
            lng
          );
          const timeDiff = timestamp - lastPosition.current.timestamp;
          speed = calculateSpeed(dist, timeDiff);
        }
        
        lastPosition.current = { lat, lng, timestamp };
        
        // Reverse geocoding for nearest location name
        let locationName = 'Over Ocean';
        try {
          const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=3&addressdetails=1`);
          const geoData = await geoRes.json();
          if (geoData && geoData.address) {
            locationName = geoData.address.country || geoData.address.state || geoData.name || 'Over Land';
          }
        } catch (e) {
          console.warn("Geocoding failed", e);
        }

        setIssData(prev => {
          const newPath = [...prev.path, [lat, lng]].slice(-15);
          return {
            ...prev,
            latitude: lat,
            longitude: lng,
            speed: speed || prev.speed,
            locationName,
            path: newPath
          };
        });
        setError(null);
      } else {
        setError("Failed to fetch ISS data");
      }
    } catch (err) {
      setError("Network error fetching ISS data");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPeopleInSpace = useCallback(async () => {
    try {
      // Using codetabs proxy to bypass strict CORS blocking on http://api.open-notify.org in some browser configs
      const proxyUrl = `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent('http://api.open-notify.org/astros.json')}`;
      const response = await fetch(proxyUrl);
      const data = await response.json();
      
      if (data.message === 'success') {
        setIssData(prev => ({
          ...prev,
          totalPeople: data.number,
          people: data.people
        }));
      }
    } catch (err) {
      console.error("Failed to fetch astronauts:", err);
    }
  }, []);

  useEffect(() => {
    fetchPeopleInSpace();
    fetchISSLocation();
    
    const interval = setInterval(() => {
      fetchISSLocation();
    }, 15000);
    
    return () => clearInterval(interval);
  }, [fetchISSLocation, fetchPeopleInSpace]);

  return { issData, loading, error, refresh: fetchISSLocation };
};
