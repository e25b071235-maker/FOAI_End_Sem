import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Map as MapIcon, RefreshCw, Users } from 'lucide-react';

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25],
});

// Component to control map view
const MapController = ({ center, isRecentering, onRecenterComplete }) => {
  const map = useMap();
  const [initialCentered, setInitialCentered] = React.useState(false);

  useEffect(() => {
    if (center[0] !== 0 && center[1] !== 0) {
      if (!initialCentered) {
        map.setView(center, map.getZoom(), { animate: true });
        setInitialCentered(true);
      } else if (isRecentering) {
        map.setView(center, map.getZoom(), { animate: true });
        onRecenterComplete();
      }
    }
  }, [center[0], center[1], map, initialCentered, isRecentering, onRecenterComplete]);
  return null;
};

const Map = ({ issData, onRefresh, loading }) => {
  const position = [issData.latitude, issData.longitude];
  const isValidPosition = position[0] !== 0 || position[1] !== 0;
  const [isRecentering, setIsRecentering] = React.useState(false);

  return (
    <div className="card iss-map-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '500px' }}>
      <div className="section-title" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapIcon size={24} color="var(--accent-primary)" />
          <h2>Live ISS Tracking</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className="btn-secondary" 
            onClick={() => setIsRecentering(true)}
            disabled={!isValidPosition}
            style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', borderRadius: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            Re-center
          </button>
          <button 
            className="btn-icon" 
            onClick={onRefresh} 
            disabled={loading}
            title="Refresh position"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div style={{ flex: 1, borderRadius: '0.5rem', overflow: 'hidden', position: 'relative' }}>
        {isValidPosition ? (
          <MapContainer 
            center={position} 
            zoom={4} 
            minZoom={2}
            maxBounds={[[-90, -180], [90, 180]]}
            maxBoundsViscosity={1.0}
            style={{ height: '100%', width: '100%', zIndex: 1 }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              noWrap={true}
              bounds={[[-90, -180], [90, 180]]}
            />
            <Marker position={position} icon={issIcon}>
              <Popup>
                <div style={{ textAlign: 'center' }}>
                  <strong>International Space Station</strong><br/>
                  Speed: {issData.speed.toFixed(2)} km/h<br/>
                  Location: {issData.locationName}
                </div>
              </Popup>
            </Marker>
            {issData.path.length > 1 && (
              <Polyline positions={issData.path} color="red" weight={3} opacity={0.7} />
            )}
            <MapController center={position} isRecentering={isRecentering} onRecenterComplete={() => setIsRecentering(false)} />
          </MapContainer>
        ) : (
          <div className="skeleton" style={{ height: '100%', width: '100%' }}></div>
        )}
      </div>

      <div className="stats-grid" style={{ marginTop: '1.5rem' }}>
        <div className="stat-card">
          <span className="stat-label">Latitude and Longitude</span>
          <span className="stat-value" style={{ fontSize: '1.25rem' }}>
            {issData.latitude.toFixed(4)}&deg;, {issData.longitude.toFixed(4)}&deg;
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Speed of ISS</span>
          <span className="stat-value" style={{ fontSize: '1.25rem' }}>
            {issData.speed.toFixed(2)} km/h
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Number of positions tracked</span>
          <span className="stat-value" style={{ fontSize: '1.25rem' }}>
            {issData.path.length} positions
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Current location name</span>
          <span className="stat-value" style={{ fontSize: '1.1rem', wordBreak: 'break-word' }}>
            {issData.locationName}
          </span>
        </div>
        <div className="stat-card" style={{ gridColumn: 'span 2' }}>
          <span className="stat-label">People in Space</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Users size={20} color="var(--accent-primary)" />
            <span className="stat-value" style={{ fontSize: '1.25rem' }}>
              {issData.totalPeople}
            </span>
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {issData.people.map(p => p.name).join(', ') || 'Loading...'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Map;
