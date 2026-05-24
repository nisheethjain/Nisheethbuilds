import React, { useState, useEffect } from 'react';
import { socket } from './socket';
import Home from './pages/Home';
import GroupDetails from './pages/GroupDetails';
import TripDashboard from './pages/TripDashboard';
import LeftToolbar from './components/LeftToolbar';
import LeftDrawer from './components/LeftDrawer';
import { Bike, ShieldAlert } from 'lucide-react';


const API_BASE = 'http://localhost:3001/api';

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'group' | 'trip'
  
  // Profile state
  const [profile, setProfile] = useState(null);
  
  // Core Domain state
  const [group, setGroup] = useState(null);
  const [bikers, setBikers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);

  // Left Toolbar & collapsible drawer panel states
  const [activeTab, setActiveTab] = useState(null);
  const [ridersVisible, setRidersVisible] = useState(true);
  const [chatVisible, setChatVisible] = useState(true);
  const [theme, setTheme] = useState('blue');
  const [recentGroups, setRecentGroups] = useState([]);

  // Load saved theme and recents list on mount
  useEffect(() => {
    const savedRecents = localStorage.getItem('ridesync_recent_groups');
    if (savedRecents) {
      setRecentGroups(JSON.parse(savedRecents));
    }
    const savedTheme = localStorage.getItem('ridesync_theme');
    if (savedTheme) {
      handleThemeChange(savedTheme);
    }
    const savedProfile = localStorage.getItem('ridesync_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('ridesync_theme', newTheme);
    
    // Update HSL custom variables dynamically on root DOM
    const root = document.documentElement;
    if (newTheme === 'green') {
      root.style.setProperty('--accent-cyan', '#39ff14');
      root.style.setProperty('--accent-blue', '#2ec4b6');
    } else if (newTheme === 'steel') {
      root.style.setProperty('--accent-cyan', '#e2e8f0');
      root.style.setProperty('--accent-blue', '#94a3b8');
    } else { // default 'blue'
      root.style.setProperty('--accent-cyan', '#00f2fe');
      root.style.setProperty('--accent-blue', '#4facfe');
    }
  };

  const handleGroupSelect = async (code) => {
    setActiveTab(null); // close drawer
    const savedProfile = localStorage.getItem('ridesync_profile');
    if (!savedProfile) {
      setError('Emergency biker details profile required to switch groups.');
      return;
    }
    
    // Clean socket disconnection
    socket.disconnect();
    
    const profileObj = JSON.parse(savedProfile);
    await handleJoinGroup(code, profileObj);
  };

  const handleSendSOS = (sosMsg) => {
    handleSendMessage(sosMsg);
    setActiveTab(null);
  };

  
  // Sockets & Event Listeners
  useEffect(() => {
    // Basic connectivity
    socket.on('connect', () => {
      console.log('Connected to RideSync Socket server, id:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from RideSync Socket server');
    });

    // Real-time roster synchronization
    socket.on('group-bikers-updated', (updatedBikers) => {
      setBikers(updatedBikers);
    });

    socket.on('trip-bikers-updated', (updatedBikers) => {
      setBikers(updatedBikers);
    });

    // Location broadcast
    socket.on('location-updated', (data) => {
      setBikers((prev) => 
        prev.map((b) => b.id === data.bikerId ? { ...b, lat: data.lat, lng: data.lng, lastUpdated: data.lastUpdated } : b)
      );
    });

    // Chat synchronization
    socket.on('chat-history', (history) => {
      setMessages(history);
    });

    socket.on('message-received', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    // Trip coordination events
    socket.on('trip-started', (data) => {
      // Proactively fetch updated trips list
      if (group) {
        fetchGroupDetails(group.code);
      }
      showBannerNotification(`Ride Started: "${data.name}"!`);
    });

    socket.on('trip-ended', (data) => {
      // Re-fetch group details to show completed state
      if (group) {
        fetchGroupDetails(group.code);
      }
      
      // If we are currently inside that trip, exit it automatically
      setActiveTrip(null);
      setScreen('group');
      showBannerNotification(`Ride session has been completed by the host.`);
    });

    socket.on('error-msg', (data) => {
      setError(data.message);
    });

    socket.on('notification', (data) => {
      showBannerNotification(data.message);
      // Trigger roster fetch or simply let the other events handle it
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('group-bikers-updated');
      socket.off('trip-bikers-updated');
      socket.off('location-updated');
      socket.off('chat-history');
      socket.off('message-received');
      socket.off('trip-started');
      socket.off('trip-ended');
      socket.off('error-msg');
      socket.off('notification');
    };
  }, [group]);

  // Toast notification simulation
  const [notification, setNotification] = useState(null);
  const showBannerNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 5000);
  };

  // REST API: Fetch Group Details — returns the group object for callers
  const fetchGroupDetails = async (code) => {
    try {
      const res = await fetch(`${API_BASE}/groups/${code}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to retrieve group details');
      }
      setGroup(data.group);
      setTrips(data.trips || []);
      return data.group; // Return so callers can use the fresh group object
    } catch (err) {
      console.error(err);
      setError(err.message);
      throw err;
    }
  };

  // REST API: Create Group
  const handleCreateGroup = async (groupName, bikerProfile) => {
    setError(null);
    try {
      setProfile(bikerProfile);
      localStorage.setItem('ridesync_profile', JSON.stringify(bikerProfile));
      const res = await fetch(`${API_BASE}/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: groupName, hostName: bikerProfile.name })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create group');
      }

      // Add to local storage recents
      saveToRecents(data.code, groupName);

      // Save group (hostId is a temp placeholder at this point)
      setGroup(data.group);
      setScreen('group');
      
      // Connect Socket.io and join the group room
      socket.connect();
      socket.emit('join-group', {
        name: bikerProfile.name,
        phone: bikerProfile.phone,
        bloodType: bikerProfile.bloodType,
        isHost: true,
        groupCode: data.code
      });

      // After the server processes join-group, it broadcasts group-bikers-updated.
      // Listen once to sync the updated hostId (now = socket.id) back into state.
      socket.once('group-bikers-updated', () => {
        // Re-fetch group so group.hostId reflects the real socket.id assigned by server
        fetchGroupDetails(data.code);
      });

    } catch (err) {
      setError(err.message);
    }
  };

  // REST API: Join Group
  const handleJoinGroup = async (code, bikerProfile, bypassFetch = false) => {
    setError(null);
    try {
      setProfile(bikerProfile);
      localStorage.setItem('ridesync_profile', JSON.stringify(bikerProfile));
      
      // Fetch details first to verify existence
      const groupData = await fetchGroupDetails(code);

      // Add to local storage recents (use returned name if group state not yet set)
      const groupName = groupData?.name || 'Riders Group';
      saveToRecents(code, groupName);

      setScreen('group');

      // Connect Socket.io
      socket.connect();
      socket.emit('join-group', {
        name: bikerProfile.name,
        phone: bikerProfile.phone,
        bloodType: bikerProfile.bloodType,
        isHost: false,
        groupCode: code
      });
    } catch (err) {
      setError(err.message);
    }
  };

  // REST API: Start Trip
  const handleStartTrip = async (tripName) => {
    if (!group || !socket.id) return;
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupCode: group.code, name: tripName, hostId: socket.id })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to start trip');
      }

      // Notify all users in group via socket
      socket.emit('start-trip', {
        groupCode: group.code,
        tripId: data.trip.id,
        name: tripName
      });

      // Navigate host automatically into the trip dashboard
      handleEnterTrip(data.trip);

    } catch (err) {
      setError(err.message);
    }
  };

  // REST API: End Trip
  const handleEndTrip = async () => {
    if (!activeTrip || !group) return;
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/trips/${activeTrip.id}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostId: socket.id })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to complete trip');
      }

      // Broadcast trip-ended
      socket.emit('end-trip', { groupCode: group.code, tripId: activeTrip.id });

      setActiveTrip(null);
      setScreen('group');
      
      // Proactively fetch updated logs
      fetchGroupDetails(group.code);
    } catch (err) {
      setError(err.message);
    }
  };

  // Local navigation: Join active trip room
  const handleEnterTrip = (trip) => {
    setActiveTrip(trip);
    setScreen('trip');
    
    // Clear trip messages and emit join
    setMessages([]);
    socket.emit('join-trip', { tripId: trip.id, groupCode: group.code });
  };

  // Sockets: Leave trip explicitly (back to group)
  const handleExitTrip = () => {
    if (!activeTrip || !group) return;
    socket.emit('leave-trip', { tripId: activeTrip.id, groupCode: group.code });
    setActiveTrip(null);
    setScreen('group');
    // Fetch group level rosters & history
    fetchGroupDetails(group.code);
  };

  // Sockets: Disconnect & Return home
  const handleExitGroup = () => {
    // Guard: already on home with no group — nothing to exit
    if (screen === 'home' && !group) return;
    socket.disconnect();
    setGroup(null);
    setActiveTrip(null);
    setBikers([]);
    setTrips([]);
    setMessages([]);
    setActiveTab(null);
    setScreen('home');
  };

  // Sockets: Send Chat message
  const handleSendMessage = (text) => {
    if (!group) return;
    socket.emit('send-message', {
      message: text,
      groupCode: group.code,
      tripId: activeTrip ? activeTrip.id : undefined
    });
  };

  // Sockets: GPS Location share trigger
  const handleLocationUpdate = (lat, lng) => {
    if (!group) return;
    socket.emit('update-location', {
      lat,
      lng,
      groupCode: group.code,
      tripId: activeTrip ? activeTrip.id : undefined
    });
  };

  // Local storage helper
  const saveToRecents = (code, name) => {
    try {
      const recents = JSON.parse(localStorage.getItem('ridesync_recent_groups') || '[]');
      const filtered = recents.filter(g => g.code !== code);
      filtered.unshift({ code, name: name || 'Riders Group' });
      const sliced = filtered.slice(0, 5); // Store top 5 recents
      localStorage.setItem('ridesync_recent_groups', JSON.stringify(sliced));
    } catch (e) {
      console.error(e);
    }
  };

  const isHost = group && socket.id && group.hostId === socket.id;

  return (
    <div className="app-container">
      {/* Dynamic Toast Alert Header */}
      {notification && (
        <div 
          className="glass-panel-heavy"
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10000,
            padding: '10px 24px',
            border: '1px solid var(--accent-cyan)',
            color: 'var(--accent-cyan)',
            boxShadow: '0 0 20px rgba(0, 242, 254, 0.3)',
            borderRadius: '30px',
            fontSize: '0.85rem',
            fontWeight: 600,
            animation: 'pulse-cyan 3s infinite'
          }}
        >
          🔔 {notification}
        </div>
      )}

      {/* ====== LEFT TOOLBAR ====== */}
      <LeftToolbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        screen={screen}
        ridersVisible={ridersVisible}
        onToggleRiders={() => setRidersVisible(v => !v)}
        chatVisible={chatVisible}
        onToggleChat={() => setChatVisible(v => !v)}
        onExitGroup={handleExitGroup}
      />

      {/* ====== SLIDING DRAWER PANEL ====== */}
      <LeftDrawer
        activeTab={activeTab}
        onClose={() => setActiveTab(null)}
        recentGroups={recentGroups}
        onGroupSelect={handleGroupSelect}
        profile={profile}
        activeBikerId={socket.id}
        bikers={bikers}
        onSendSOS={handleSendSOS}
        theme={theme}
        onThemeChange={handleThemeChange}
      />

      {/* ====== MAIN LAYOUT WRAPPER (header + scrollable content) ====== */}
      <div className="main-layout-wrapper">
        {/* Main Header */}
        <header>
          <div className="logo" onClick={screen === 'home' ? null : handleExitGroup} style={{ cursor: screen === 'home' ? 'default' : 'pointer' }}>
            <Bike size={24} style={{ stroke: 'url(#cyber-grad)' }} />
            <span>RideSync</span>
            
            {/* SVG Gradient definition for Lucide icons */}
            <svg width="0" height="0">
              <defs>
                <linearGradient id="cyber-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4facfe" />
                  <stop offset="100%" stopColor="#00f2fe" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {group && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Group:</span>
              <span style={{ fontWeight: 'bold', fontFamily: 'var(--font-title)', color: 'var(--accent-cyan)', letterSpacing: '0.05em' }}>
                {group.code}
              </span>
            </div>
          )}
        </header>

        {/* App Body Content */}
        <main className="main-content">
          {error && (
            <div 
              className="glass-panel" 
              style={{ 
                background: 'rgba(255, 51, 102, 0.1)', 
                border: '1px solid rgba(255, 51, 102, 0.3)', 
                color: 'var(--accent-red)', 
                padding: '0.8rem 1.2rem', 
                borderRadius: '12px', 
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
              <button 
                onClick={() => setError(null)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}
              >
                ×
              </button>
            </div>
          )}

          {screen === 'home' && (
            <Home 
              onJoinGroup={handleJoinGroup} 
              onCreateGroup={handleCreateGroup} 
            />
          )}

          {screen === 'group' && group && (
            <GroupDetails
              group={group}
              bikers={bikers}
              trips={trips}
              isHost={isHost}
              currentBikerId={socket.id}
              onStartTrip={handleStartTrip}
              onEnterTrip={handleEnterTrip}
              onExitGroup={handleExitGroup}
            />
          )}

          {screen === 'trip' && activeTrip && (
            <TripDashboard
              trip={activeTrip}
              bikers={bikers}
              messages={messages}
              currentBikerId={socket.id}
              isHost={isHost}
              onSendMessage={handleSendMessage}
              onLocationUpdate={handleLocationUpdate}
              onEndTrip={handleEndTrip}
              onExitTrip={handleExitTrip}
              ridersVisible={ridersVisible}
              chatVisible={chatVisible}
            />
          )}
        </main>
      </div>
    </div>
  );
}
