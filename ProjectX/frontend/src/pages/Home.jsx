import React, { useState, useEffect } from 'react';
import { Shield, Key, Compass, History, HelpCircle } from 'lucide-react';

export default function Home({ onJoinGroup, onCreateGroup }) {
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    bloodType: 'O+'
  });

  const [joinCode, setJoinCode] = useState('');
  const [groupName, setGroupName] = useState('');
  const [recentGroups, setRecentGroups] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Load profile and recents on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('ridesync_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    const savedRecents = localStorage.getItem('ridesync_recent_groups');
    if (savedRecents) {
      setRecentGroups(JSON.parse(savedRecents));
    }
  }, []);

  const saveProfile = (newProfile) => {
    setProfile(newProfile);
    localStorage.setItem('ridesync_profile', JSON.stringify(newProfile));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...profile, [name]: value };
    saveProfile(updated);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!profile.name || !profile.phone) {
      setErrorMsg('Please complete your biker details profile first!');
      return;
    }
    if (!joinCode || joinCode.length !== 6) {
      setErrorMsg('Please enter a valid 6-character group code.');
      return;
    }
    onJoinGroup(joinCode.toUpperCase().trim(), profile, false);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!profile.name || !profile.phone) {
      setErrorMsg('Please complete your biker details profile first!');
      return;
    }
    if (!groupName.trim()) {
      setErrorMsg('Please specify a group name.');
      return;
    }
    onCreateGroup(groupName.trim(), profile);
  };

  const handleRecentClick = (code) => {
    if (!profile.name || !profile.phone) {
      setErrorMsg('Please enter your biker details before joining a past group.');
      return;
    }
    onJoinGroup(code, profile, false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '1rem 0' }}>
      {/* Hero Header Section */}
      <div style={{ textAlign: 'center', margin: '2rem 0 1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: '1.1', marginBottom: '0.8rem' }}>
          Real-Time Biking,{' '}
          <span style={{ background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            In Sync
          </span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
          Create groups with 6-digit codes, track each other live on open-source maps, and coordinate together via group chat. Safety first, synchronization always.
        </p>
      </div>

      {errorMsg && (
        <div 
          className="glass-panel" 
          style={{ 
            background: 'rgba(255, 51, 102, 0.1)', 
            border: '1px solid rgba(255, 51, 102, 0.3)', 
            color: 'var(--accent-red)', 
            padding: '1rem', 
            borderRadius: '12px', 
            textAlign: 'center',
            fontSize: '0.95rem'
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Main Forms Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        
        {/* Step 1: Rider Profile Card */}
        <div className="glass-panel-heavy" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(0, 242, 254, 0.1)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: 'var(--accent-cyan)' }}>
              <Shield size={20} />
            </div>
            <div>
              <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.25rem', fontWeight: 700 }}>1. Biker Profile</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Required for team tracking and safety info</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>
                FULL NAME
              </label>
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleInputChange}
                placeholder="e.g., Jane Doe"
                className="cyber-input"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>
                PHONE NUMBER (Emergency / Calling)
              </label>
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleInputChange}
                placeholder="e.g., +1 234 567 890"
                className="cyber-input"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>
                BLOOD GROUP
              </label>
              <select
                name="bloodType"
                value={profile.bloodType}
                onChange={handleInputChange}
                className="cyber-input"
                style={{ appearance: 'none', cursor: 'pointer' }}
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(b => (
                  <option key={b} value={b} style={{ background: 'var(--bg-secondary)', color: '#fff' }}>{b}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Join or Create Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Join Group */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Key size={18} style={{ color: 'var(--accent-cyan)' }} />
              <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600 }}>Join Existing Group</h3>
            </div>
            
            <form onSubmit={handleJoinSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ENTER 6-DIGIT CODE"
                maxLength={6}
                className="cyber-input"
                style={{ textTransform: 'uppercase', textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.2em' }}
              />
              <button type="submit" className="cyber-btn">
                Join
              </button>
            </form>
          </div>

          {/* Create Group */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={18} style={{ color: 'var(--accent-blue)' }} />
              <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600 }}>Create New Group</h3>
            </div>
            
            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g., Morning Weekend Riders"
                className="cyber-input"
              />
              <button type="submit" className="cyber-btn-secondary" style={{ width: '100%' }}>
                Create Group & Get Code
              </button>
            </form>
          </div>

        </div>
      </div>

      {/* Recents History Panel */}
      {recentGroups.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
            <History size={16} style={{ color: 'var(--text-muted)' }} />
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Recently Visited Groups
            </h3>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
            {recentGroups.map((g) => (
              <div 
                key={g.code}
                onClick={() => handleRecentClick(g.code)}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  transition: 'var(--transition)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.borderColor = 'var(--accent-cyan)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                }}
              >
                <span style={{ fontWeight: 'bold', fontFamily: 'var(--font-title)', color: 'var(--accent-cyan)', letterSpacing: '0.05em' }}>
                  {g.code}
                </span>
                <span style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>
                  {g.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
