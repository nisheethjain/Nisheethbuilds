import React from 'react';
import { Phone, Award, ShieldAlert } from 'lucide-react';

export default function BikerList({ bikers, currentBikerId, onBikerClick }) {
  return (
    <div className="biker-list-panel glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1.2rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Active Riders</span>
          <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '12px', color: 'var(--accent-cyan)' }}>
            {bikers.length}
          </span>
        </h3>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.8rem' }}>
        {bikers.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No riders online in this session.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {bikers.map((biker) => {
              const isSelf = biker.id === currentBikerId;
              const initials = biker.name ? biker.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'R';
              
              return (
                <div 
                  key={biker.id}
                  onClick={() => onBikerClick && onBikerClick(biker)}
                  className="biker-card-item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.8rem',
                    borderRadius: '12px',
                    background: isSelf ? 'rgba(0, 242, 254, 0.05)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isSelf ? 'rgba(0, 242, 254, 0.25)' : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateX(4px)';
                    e.currentTarget.style.background = isSelf ? 'rgba(0, 242, 254, 0.08)' : 'rgba(255,255,255,0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.background = isSelf ? 'rgba(0, 242, 254, 0.05)' : 'rgba(255,255,255,0.02)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div 
                      className="user-avatar"
                      style={{
                        background: biker.isHost 
                          ? 'linear-gradient(135deg, var(--accent-green), #2ec4b6)' 
                          : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                        boxShadow: biker.isHost 
                          ? '0 0 8px rgba(57, 255, 20, 0.2)' 
                          : 'none'
                      }}
                    >
                      {initials}
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: isSelf ? 'var(--accent-cyan)' : 'var(--text-main)' }}>
                          {biker.name} {isSelf && '(You)'}
                        </span>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="blood-tag">{biker.bloodType}</span>
                        {biker.isHost && <span className="host-tag">Host</span>}
                      </div>
                    </div>
                  </div>
                  
                  {biker.phone && (
                    <a 
                      href={`tel:${biker.phone}`}
                      onClick={(e) => e.stopPropagation()} // Stop map click trigger
                      title={`Call ${biker.name}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--accent-cyan)',
                        transition: 'var(--transition)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--accent-cyan)';
                        e.currentTarget.style.color = '#000';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                        e.currentTarget.style.color = 'var(--accent-cyan)';
                      }}
                    >
                      <Phone size={14} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
