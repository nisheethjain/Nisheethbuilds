import React, { useEffect, useRef, useState } from 'react';
import { Navigation, Play, Pause } from 'lucide-react';


export default function MapTracker({ bikers, currentBikerId, selectedBiker, onLocationUpdate }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({}); // Store bikerId -> L.marker
  const [mockActive, setMockActive] = useState(false);
  const [simulationActive, setSimulationActive] = useState(false);
  const simulationIntervalRef = useRef(null);
  const currentCoordsRef = useRef({ lat: 28.6139, lng: 77.2090 }); // Default: New Delhi, India

  // Initialize Map
  useEffect(() => {
    // Check if Leaflet L is loaded from HTML CDN
    if (!window.L) {
      console.error('Leaflet is not loaded!');
      return;
    }

    const L = window.L;

    // Use current biker's location if available, else default
    const selfBiker = bikers.find(b => b.id === currentBikerId);
    let startLat = 28.6139;
    let startLng = 77.2090;

    if (selfBiker && selfBiker.lat !== 0 && selfBiker.lng !== 0) {
      startLat = selfBiker.lat;
      startLng = selfBiker.lng;
    }

    currentCoordsRef.current = { lat: startLat, lng: startLng };

    // Create map
    const map = L.map(mapContainerRef.current, {
      center: [startLat, startLng],
      zoom: 15,
      zoomControl: true
    });

    mapRef.current = map;

    // OpenStreetMap dark styled tile layer (styled in index.css inversion)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Map Click Handler for Mocking Location
    map.on('click', (e) => {
      // Access state via ref to prevent stale closuring in Leaflet event listeners
      if (currentCoordsRef.current.mockActive) {
        const { lat, lng } = e.latlng;
        currentCoordsRef.current.lat = lat;
        currentCoordsRef.current.lng = lng;
        
        if (onLocationUpdate) {
          onLocationUpdate(lat, lng);
        }
      }
    });

    // Cleanup on unmount
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markersRef.current = {};
    };
  }, []);

  // Update currentCoordsRef when mockActive state changes
  useEffect(() => {
    currentCoordsRef.current.mockActive = mockActive;
  }, [mockActive]);

  // Handle selected biker zooming/focusing
  useEffect(() => {
    if (mapRef.current && selectedBiker && selectedBiker.lat !== 0 && selectedBiker.lng !== 0) {
      mapRef.current.setView([selectedBiker.lat, selectedBiker.lng], 16, {
        animate: true,
        duration: 1.0
      });
      
      // Open the marker's popup
      const marker = markersRef.current[selectedBiker.id];
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedBiker]);

  // Synchronize Markers
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;
    const map = mapRef.current;
    
    const activeBikerIds = new Set(bikers.map(b => b.id));

    // Remove offline markers
    Object.keys(markersRef.current).forEach((bikerId) => {
      if (!activeBikerIds.has(bikerId)) {
        markersRef.current[bikerId].remove();
        delete markersRef.current[bikerId];
      }
    });

    // Add or update markers
    bikers.forEach((biker) => {
      if (biker.lat === 0 && biker.lng === 0) return; // Skip invalid coordinates

      const initials = biker.name ? biker.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'B';
      
      // Build premium custom HTML marker
      const customIcon = L.divIcon({
        className: 'custom-biker-marker',
        html: `
          <div class="marker-pin-container">
            <div class="marker-avatar ${biker.isHost ? 'host' : ''}">${initials}</div>
            <div class="marker-pulse ${biker.isHost ? 'host' : ''}"></div>
            <div class="marker-label">${biker.name}</div>
          </div>
        `,
        iconSize: [40, 60],
        iconAnchor: [20, 48],
        popupAnchor: [0, -45]
      });

      const popupContent = `
        <div style="font-family: var(--font-body); min-width: 150px; padding: 4px;">
          <h4 style="font-weight: 700; margin: 0 0 6px 0; font-size: 1rem; color: var(--accent-cyan); font-family: var(--font-title);">
            ${biker.name}
          </h4>
          <div style="display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; color: #fff;">
            <div>🩸 <strong>Blood Type:</strong> <span class="blood-tag">${biker.bloodType}</span></div>
            <div>📱 <strong>Phone:</strong> <a href="tel:${biker.phone}" style="color: var(--accent-blue); text-decoration: none;">${biker.phone}</a></div>
            <div>⚡ <strong>Role:</strong> ${biker.isHost ? '<span class="host-tag">Group Host</span>' : 'Rider'}</div>
          </div>
        </div>
      `;

      if (markersRef.current[biker.id]) {
        // Update existing marker coordinate and icon (if role changed)
        const marker = markersRef.current[biker.id];
        marker.setLatLng([biker.lat, biker.lng]);
        marker.setIcon(customIcon);
        marker.setPopupContent(popupContent);
      } else {
        // Create new marker
        const marker = L.marker([biker.lat, biker.lng], { icon: customIcon })
          .addTo(map)
          .bindPopup(popupContent);
        
        markersRef.current[biker.id] = marker;
      }
    });

    // Auto-fit bounds if we just loaded markers and map has no other view set
    if (bikers.length > 0 && Object.keys(markersRef.current).length === 1 && !selectedBiker) {
      const validBikers = bikers.filter(b => b.lat !== 0 && b.lng !== 0);
      if (validBikers.length > 0) {
        map.setView([validBikers[0].lat, validBikers[0].lng], 15);
      }
    }
  }, [bikers, currentBikerId]);

  // Handle Location Simulation logic
  useEffect(() => {
    if (simulationActive) {
      let angle = 0;
      const radius = 0.005; // radius in degrees (~500m)
      const centerLat = currentCoordsRef.current.lat;
      const centerLng = currentCoordsRef.current.lng;

      // Broadcast initial location if we have one
      if (onLocationUpdate) {
        onLocationUpdate(centerLat, centerLng);
      }

      simulationIntervalRef.current = setInterval(() => {
        // Move in a parametric figure-8/lemniscate pattern or circular orbit for cool visual tracking!
        angle += 0.05;
        const newLat = centerLat + Math.sin(angle) * radius;
        const newLng = centerLng + Math.sin(2 * angle) * (radius * 1.5); // figure-8 shape!

        currentCoordsRef.current.lat = newLat;
        currentCoordsRef.current.lng = newLng;

        if (onLocationUpdate) {
          onLocationUpdate(newLat, newLng);
        }
      }, 2000); // Update location every 2 seconds
    } else {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
      }
    }

    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, [simulationActive]);

  const toggleMock = () => {
    setMockActive(!mockActive);
    if (simulationActive) {
      setSimulationActive(false);
    }
  };

  const toggleSimulation = () => {
    setSimulationActive(!simulationActive);
    if (!simulationActive) {
      setMockActive(false);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Simulation Controls Overlay */}
      <div 
        className="glass-panel-heavy"
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 1000,
          padding: '0.8rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          border: '1px solid var(--border-color)',
          maxWidth: '300px'
        }}
      >
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          GPS Simulator Controls
        </span>
        
        <div style={{ display: 'flex', gap: '6px' }}>
          <button 
            onClick={toggleMock}
            className="cyber-btn"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              borderRadius: '8px',
              background: mockActive ? 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))' : 'rgba(255,255,255,0.06)',
              color: mockActive ? '#000' : 'var(--text-main)',
              border: mockActive ? 'none' : '1px solid var(--border-color)',
              flex: 1
            }}
          >
            <Navigation size={12} style={{ transform: mockActive ? 'rotate(45deg)' : 'none' }} />
            {mockActive ? 'Click Map!' : 'Set Location'}
          </button>
          
          <button 
            onClick={toggleSimulation}
            className="cyber-btn"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              borderRadius: '8px',
              background: simulationActive ? 'linear-gradient(135deg, var(--accent-green), #2ec4b6)' : 'rgba(255,255,255,0.06)',
              color: simulationActive ? '#000' : 'var(--text-main)',
              border: simulationActive ? 'none' : '1px solid var(--border-color)',
              flex: 1
            }}
          >
            {simulationActive ? <Pause size={12} /> : <Play size={12} />}
            {simulationActive ? 'Stop Ride' : 'Simulate Ride'}
          </button>
        </div>
        
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>
          {mockActive && '⚠️ Click anywhere on the map to instantly teleport your rider marker to that spot!'}
          {simulationActive && '🚴 Moving automatically in a figure-8 ride simulation. Open another browser tab with this code to watch yourself move in real time!'}
          {!mockActive && !simulationActive && 'Enable "Set Location" and click on the map to position yourself, or hit "Simulate Ride" to ride automatically.'}
        </span>
      </div>

      {/* Actual Map Container */}
      <div 
        ref={mapContainerRef} 
        style={{ 
          width: '100%', 
          height: '100%', 
          minHeight: '400px'
        }} 
      />
    </div>
  );
}
