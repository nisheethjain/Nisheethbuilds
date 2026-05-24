import React, { useState } from 'react';
import { LogOut, CheckSquare, StopCircle, Eye } from 'lucide-react';
import BikerList from '../components/BikerList';
import ChatWindow from '../components/ChatWindow';
import MapTracker from '../components/MapTracker';

export default function TripDashboard({
  trip,
  bikers,
  messages,
  currentBikerId,
  isHost,
  onSendMessage,
  onLocationUpdate,
  onEndTrip,
  onExitTrip,
  ridersVisible = true,
  chatVisible = true
}) {
  const [selectedBiker, setSelectedBiker] = useState(null);

  const handleBikerClick = (biker) => {
    setSelectedBiker(biker);
  };

  // Compute dynamic grid layout based on left toolbar visibility selectors
  let gridColumns = '2.5fr';
  if (ridersVisible && chatVisible) {
    gridColumns = '1.2fr 2.5fr 1.3fr';
  } else if (ridersVisible) {
    gridColumns = '1.2fr 3.8fr';
  } else if (chatVisible) {
    gridColumns = '3.7fr 1.3fr';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: 'calc(100vh - 120px)' }}>
      {/* Top Header Actions */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '0.8rem 1.2rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="pulse-indicator" style={{ transform: 'translateY(1px)' }} />
          <div>
            <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: 0 }}>
              {trip.name}
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Live Ride Tracking Room
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={onExitTrip}
            className="cyber-btn-secondary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', gap: '6px' }}
          >
            <LogOut size={14} /> Exit Trip
          </button>
          
          {isHost && (
            <button 
              onClick={onEndTrip}
              className="cyber-btn"
              style={{ 
                padding: '0.5rem 1rem', 
                fontSize: '0.8rem', 
                background: 'linear-gradient(135deg, var(--accent-red), #d90429)',
                color: '#fff',
                gap: '6px' 
              }}
            >
              <StopCircle size={14} /> End Trip
            </button>
          )}
        </div>
      </div>

      {/* Responsive Workspace Grid */}
      <div 
        style={{ 
          flex: 1, 
          display: 'grid', 
          gridTemplateColumns: gridColumns, 
          gap: '1rem',
          minHeight: 0 // Crucial for overflow scroll inside subcomponents
        }}
        className="dashboard-grid"
      >
        {/* Left Column: Biker List */}
        {ridersVisible && (
          <div style={{ minHeight: 0 }}>
            <BikerList 
              bikers={bikers} 
              currentBikerId={currentBikerId} 
              onBikerClick={handleBikerClick}
            />
          </div>
        )}

        {/* Center Column: Massive Map (The primary UI focus) */}
        <div style={{ minHeight: 0, position: 'relative' }}>
          <MapTracker 
            bikers={bikers} 
            currentBikerId={currentBikerId} 
            selectedBiker={selectedBiker}
            onLocationUpdate={onLocationUpdate}
          />
        </div>

        {/* Right Column: Chat Window */}
        {chatVisible && (
          <div style={{ minHeight: 0 }}>
            <ChatWindow 
              messages={messages} 
              currentBikerId={currentBikerId} 
              onSendMessage={onSendMessage}
            />
          </div>
        )}
      </div>

      {/* Small responsive CSS injector */}
      <style>{`
        @media (max-width: 1024px) {
          .dashboard-grid {
            gridTemplateColumns: 1fr !important;
            gridTemplateRows: 400px 300px 300px !important;
            overflow-y: auto !important;
            height: auto !important;
          }
          .dashboard-grid > div {
            minHeight: auto !important;
            height: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
