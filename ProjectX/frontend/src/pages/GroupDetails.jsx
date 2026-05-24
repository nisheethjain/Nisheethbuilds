import React, { useState } from 'react';
import { Copy, Plus, ArrowLeft, LogOut, CheckCircle, XCircle, Play } from 'lucide-react';

export default function GroupDetails({ group, bikers, trips, isHost, currentBikerId, onStartTrip, onEnterTrip, onExitGroup }) {
  const [copied, setCopied] = useState(false);
  const [tripName, setTripName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartTripSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!tripName.trim()) {
      setErrorMsg('Please specify a ride name.');
      return;
    }
    onStartTrip(tripName.trim());
    setTripName('');
  };

  // Group trips by status
  const activeTrips = trips.filter(t => t.status === 'active');
  const completedTrips = trips.filter(t => t.status === 'completed');
  const cancelledTrips = trips.filter(t => t.status === 'cancelled');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem 0' }}>
      
      {/* Top Header Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button 
          onClick={onExitGroup}
          className="cyber-btn-secondary" 
          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Role:</span>
          {isHost ? (
            <span className="host-tag" style={{ padding: '4px 8px' }}>Group Host</span>
          ) : (
            <span className="user-pill" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>Participant</span>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Column: Group Details & Online Users */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Card: Group Code Card */}
          <div className="glass-panel-heavy" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '2px' }}>
                {group.name}
              </h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Riders Group Hub</span>
            </div>

            <div 
              style={{ 
                background: 'rgba(0, 242, 254, 0.04)', 
                border: '1px dashed rgba(0, 242, 254, 0.3)', 
                borderRadius: '12px', 
                padding: '1rem', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between' 
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  Invite Code
                </span>
                <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontFamily: 'var(--font-title)' }}>
                  {group.code}
                </span>
              </div>
              <button 
                onClick={handleCopyCode} 
                className="cyber-btn"
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', gap: '6px' }}
              >
                {copied ? 'Copied!' : <><Copy size={14} /> Copy</>}
              </button>
            </div>

            <button 
              onClick={onExitGroup}
              className="cyber-btn-danger"
              style={{ width: '100%', padding: '0.6rem 1.2rem', gap: '6px', fontSize: '0.9rem' }}
            >
              <LogOut size={16} /> Exit Group
            </button>
          </div>

          {/* Card: Online Members */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Group Roster</span>
              <span className="pulse-indicator-active" title="Roster members online in group channel" />
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {bikers.map((biker) => {
                const isSelf = biker.id === currentBikerId;
                const initials = biker.name ? biker.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'B';
                
                return (
                  <div 
                    key={biker.id}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      padding: '0.6rem 0.8rem',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div 
                        className="user-avatar"
                        style={{
                          width: '28px',
                          height: '28px',
                          fontSize: '0.75rem',
                          background: biker.isHost 
                            ? 'linear-gradient(135deg, var(--accent-green), #2ec4b6)' 
                            : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))'
                        }}
                      >
                        {initials}
                      </div>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        {biker.name} {isSelf && '(You)'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '4px' }}>
                      <span className="blood-tag" style={{ fontSize: '0.65rem' }}>{biker.bloodType}</span>
                      {biker.isHost && <span className="host-tag" style={{ fontSize: '0.65rem' }}>Host</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Column: Trips Board */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Host Controller Panel */}
          {isHost && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.8rem', color: 'var(--accent-cyan)' }}>
                Ride Coordinator Panel
              </h3>
              
              <form onSubmit={handleStartTripSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                    NEW TRIP / RIDE NAME
                  </label>
                  <input
                    type="text"
                    value={tripName}
                    onChange={(e) => setTripName(e.target.value)}
                    placeholder="e.g., Sunday Hills Ride"
                    className="cyber-input"
                  />
                </div>
                {errorMsg && <span style={{ color: 'var(--accent-red)', fontSize: '0.8rem' }}>{errorMsg}</span>}
                <button type="submit" className="cyber-btn" style={{ gap: '6px', fontSize: '0.9rem' }}>
                  <Plus size={16} /> Start Ride Session
                </button>
              </form>
            </div>
          )}

          {/* active Trips */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="pulse-indicator" /> Active Ride Sessions
            </h3>

            {activeTrips.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No active rides in this group. {isHost ? 'Use the coordinator panel to kick off a ride!' : 'Wait for the host to start a ride session.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {activeTrips.map((trip) => (
                  <div 
                    key={trip.id}
                    className="glass-panel"
                    style={{
                      padding: '1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'rgba(57, 255, 20, 0.02)',
                      borderColor: 'rgba(57, 255, 20, 0.25)',
                      transition: 'var(--transition)',
                      cursor: 'pointer'
                    }}
                    onClick={() => onEnterTrip(trip)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.background = 'rgba(57, 255, 20, 0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.background = 'rgba(57, 255, 20, 0.02)';
                    }}
                  >
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{trip.name}</h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)' }}>Started just now</span>
                    </div>
                    <button className="cyber-btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: 'linear-gradient(135deg, var(--accent-green), #2ec4b6)', gap: '4px' }}>
                      <Play size={12} fill="#000" /> Enter Live Map
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Archived Trips */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem', marginBottom: '1rem' }}>
              Ride Logs & Archives
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '250px', overflowY: 'auto' }}>
              {completedTrips.length === 0 && cancelledTrips.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No historical ride logs.
                </div>
              ) : (
                <>
                  {completedTrips.map((t) => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.8rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle size={14} style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.name}</span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>Completed</span>
                    </div>
                  ))}
                  {cancelledTrips.map((t) => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.8rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <XCircle size={14} style={{ color: 'var(--accent-red)', opacity: 0.6 }} />
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>{t.name}</span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-red)', opacity: 0.6, background: 'rgba(255,51,102,0.05)', padding: '2px 6px', borderRadius: '4px' }}>Cancelled</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
