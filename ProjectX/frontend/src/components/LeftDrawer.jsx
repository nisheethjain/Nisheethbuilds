import React, { useState, useEffect, useRef } from 'react';
import { X, Navigation, CloudSun, AlertOctagon, Heart, Palette, Folder, HelpCircle } from 'lucide-react';

export default function LeftDrawer({
  activeTab,
  onClose,
  recentGroups,
  onGroupSelect,
  profile,
  activeBikerId,
  bikers,
  onSendSOS,
  theme,
  onThemeChange
}) {
  const isOpen = activeTab !== null;
  const [speed, setSpeed] = useState(24.3);
  const [distance, setDistance] = useState(14.8);
  const canvasRef = useRef(null);

  // Speedometer fluctuation interval
  useEffect(() => {
    if (activeTab === 'utilities') {
      const interval = setInterval(() => {
        setSpeed((prev) => {
          const delta = (Math.random() - 0.5) * 1.5;
          const next = prev + delta;
          return Math.max(15, Math.min(45, parseFloat(next.toFixed(1))));
        });
        setDistance((prev) => parseFloat((prev + 0.01).toFixed(2)));
      }, 1500);

      // Render custom elevation climb on mini-canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 2;

        // Draw hill profile grid
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 20) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
        }
        for (let y = 0; y < canvas.height; y += 15) {
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
        }
        ctx.stroke();

        // Draw hill curve
        ctx.strokeStyle = theme === 'green' ? '#39ff14' : theme === 'steel' ? '#e2e8f0' : '#00f2fe';
        ctx.beginPath();
        ctx.moveTo(0, 70);
        ctx.bezierCurveTo(40, 60, 80, 20, 120, 35);
        ctx.bezierCurveTo(160, 50, 200, 80, 250, 45);
        ctx.stroke();

        // Gradient fill below hill
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, theme === 'green' ? 'rgba(57, 255, 20, 0.15)' : theme === 'steel' ? 'rgba(226, 232, 240, 0.15)' : 'rgba(0, 242, 254, 0.15)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();
        ctx.fill();
      }

      return () => clearInterval(interval);
    }
  }, [activeTab, theme]);

  const handleSOSClick = () => {
    if (!profile) return;

    // Find current user's coordinate from the roster if available
    const selfBiker = bikers.find(b => b.id === activeBikerId);
    let coordsText = 'Coordinate Override not set';
    if (selfBiker && selfBiker.lat !== 0 && selfBiker.lng !== 0) {
      coordsText = `${selfBiker.lat.toFixed(5)}, ${selfBiker.lng.toFixed(5)}`;
    }

    const sosMsg = `🚨 EMERGENCY SOS HELP BROADCAST! 🚨\n👤 Rider: ${profile.name}\n🩸 Blood Group: ${profile.bloodType}\n📱 Emergency Call: ${profile.phone}\n📍 Current GPS Coordinates: ${coordsText}\n⚠️ Needs immediate assistance!`;

    if (onSendSOS) {
      onSendSOS(sosMsg);
    }
  };

  const getThemeTitle = () => {
    switch (theme) {
      case 'green': return 'Emerald Green';
      case 'steel': return 'Dark Steel';
      default: return 'Cyberpunk Neon Blue';
    }
  };

  return (
    <div className={`drawer-container ${isOpen ? 'open' : ''}`}>
      <div className="drawer-header">
        <span className="drawer-title">
          {activeTab === 'groups' && 'Ride Groups'}
          {activeTab === 'utilities' && 'Biker Utilities'}
          {activeTab === 'emergency' && 'Emergency SOS'}
          {activeTab === 'settings' && 'Aesthetics / Theme'}
        </span>
        <button className="drawer-close" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div className="drawer-body">
        {/* Draw 1: Groups panel */}
        {activeTab === 'groups' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', lineHeight: '1.4' }}>
              Select a group below to quickly coordinate or join active trips you are a member of.
            </span>

            {recentGroups.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No recently joined groups found. Submit or generate a code on the Home page to start!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {recentGroups.map((g) => (
                  <div
                    key={g.code}
                    onClick={() => onGroupSelect(g.code)}
                    className="drawer-list-item"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-title)' }}>
                        {g.code}
                      </span>
                      <Folder size={14} style={{ opacity: 0.3 }} />
                    </div>
                    <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 500 }}>
                      {g.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Draw 2: Biker Utilities panel */}
        {activeTab === 'utilities' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Speed Gauge */}
            <div style={{ textAlign: 'center' }}>
              <div className="speed-dial" style={{ borderColor: theme === 'green' ? 'rgba(57,255,20,0.1)' : theme === 'steel' ? 'rgba(226,232,240,0.1)' : 'rgba(0,242,254,0.1)', borderTopColor: 'var(--accent-cyan)', borderRightColor: 'var(--accent-cyan)' }}>
                <span className="speed-number">{speed}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>KM/H</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                Dynamic Speedometer
              </span>
            </div>

            {/* Weather & Trip widgets */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="glass-panel" style={{ flex: 1, padding: '0.8rem', textAlign: 'center', background: 'rgba(255,255,255,0.01)' }}>
                <CloudSun size={18} style={{ color: 'var(--accent-orange)', marginBottom: '4px' }} />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>WEATHER</span>
                <strong style={{ fontSize: '0.85rem', color: '#fff' }}>23°C Sunny</strong>
              </div>
              <div className="glass-panel" style={{ flex: 1, padding: '0.8rem', textAlign: 'center', background: 'rgba(255,255,255,0.01)' }}>
                <Navigation size={18} style={{ color: 'var(--accent-blue)', marginBottom: '4px' }} />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>ODOMETER</span>
                <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{distance} KM</strong>
              </div>
            </div>

            {/* Hill climber elevation */}
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                Elevation climb map
              </span>
              <div className="glass-panel" style={{ padding: '8px', background: 'rgba(0,0,0,0.15)' }}>
                <canvas ref={canvasRef} width={250} height={80} style={{ width: '100%', height: '80px', display: 'block' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                <span>Start: 120m</span>
                <span>Peak: 380m</span>
              </div>
            </div>
          </div>
        )}

        {/* Draw 3: Emergency SOS panel */}
        {activeTab === 'emergency' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div style={{ textAlign: 'center', background: 'rgba(255,51,102,0.05)', border: '1px solid rgba(255,51,102,0.2)', padding: '1rem', borderRadius: '10px' }}>
              <AlertOctagon size={24} style={{ color: 'var(--accent-red)', margin: '0 auto 6px' }} />
              <h4 style={{ color: 'var(--accent-red)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '4px' }}>SOS Alert Center</h4>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.3', display: 'block' }}>
                Pressing the button below broadcasts a high-priority emergency alert to the active group session detailing your emergency profile.
              </span>
            </div>

            <button
              onClick={handleSOSClick}
              className="cyber-btn-danger"
              style={{
                width: '100%',
                padding: '1.2rem',
                fontSize: '1rem',
                letterSpacing: '0.05em',
                background: 'linear-gradient(135deg, var(--accent-red), #d90429)',
                boxShadow: '0 0 20px rgba(255, 51, 102, 0.4)',
                animation: 'pulse-cyan 1.5s infinite'
              }}
            >
              🚨 BROADCAST SOS
            </button>

            {/* Quick helpline info */}
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                Emergency Contacts
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
                <a href="tel:100" style={{ color: 'var(--accent-red)', textDecoration: 'none', background: 'rgba(255,255,255,0.02)', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                  <strong>📞 Emergency Services</strong>
                  <span>100</span>
                </a>
                <a href="tel:112" style={{ color: 'var(--text-muted)', textDecoration: 'none', background: 'rgba(255,255,255,0.02)', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                  <strong>📞 Road Rescue Assistance</strong>
                  <span>112</span>
                </a>
              </div>
            </div>

            {/* Blood Transfusion Grid */}
            <div className="glass-panel" style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>
                🩸 SAFETY: YOUR BLOOD PROFILE
              </span>
              {profile ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.9rem', color: '#fff' }}>
                    Type: <span className="blood-tag">{profile.bloodType}</span>
                  </strong>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    Universal Donor: {profile.bloodType.startsWith('O') ? '✅ Yes' : '❌ No'}
                  </span>
                </div>
              ) : (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Profile details not loaded.
                </span>
              )}
            </div>
          </div>
        )}

        {/* Draw 4: Aesthetic settings panel */}
        {activeTab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', lineHeight: '1.4' }}>
              Switch themes in real-time to customize dashboard highlights and marker glows:
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {/* Option 1: Cyberpunk Blue */}
              <div
                onClick={() => onThemeChange('blue')}
                className={`theme-option ${theme === 'blue' || !theme ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="theme-dot" style={{ background: 'linear-gradient(135deg, #00f2fe, #4facfe)' }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Cyberpunk Neon Blue</span>
                </div>
                {(theme === 'blue' || !theme) && <Palette size={14} style={{ color: 'var(--accent-cyan)' }} />}
              </div>

              {/* Option 2: Emerald Green */}
              <div
                onClick={() => onThemeChange('green')}
                className={`theme-option ${theme === 'green' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="theme-dot" style={{ background: 'linear-gradient(135deg, #39ff14, #2ec4b6)' }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Emerald Green</span>
                </div>
                {theme === 'green' && <Palette size={14} style={{ color: 'var(--accent-cyan)' }} />}
              </div>

              {/* Option 3: Dark Steel */}
              <div
                onClick={() => onThemeChange('steel')}
                className={`theme-option ${theme === 'steel' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="theme-dot" style={{ background: 'linear-gradient(135deg, #e2e8f0, #94a3b8)' }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Dark Steel</span>
                </div>
                {theme === 'steel' && <Palette size={14} style={{ color: 'var(--accent-cyan)' }} />}
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.8rem', marginTop: '1rem' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600, marginBottom: '4px' }}>
                CURRENT ACTIVE THEME
              </span>
              <strong style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-title)' }}>
                {getThemeTitle()}
              </strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
