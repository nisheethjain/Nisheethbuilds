import React from 'react';
import { Home, Folder, Compass, ShieldAlert, Palette, Users, MessageSquare } from 'lucide-react';

export default function LeftToolbar({
  activeTab,
  onTabChange,
  screen,
  ridersVisible,
  onToggleRiders,
  chatVisible,
  onToggleChat,
  onExitGroup
}) {
  return (
    <div className="left-toolbar">
      {/* Top Logo / Home Selector */}
      <div 
        className="toolbar-logo" 
        onClick={screen === 'home' ? null : onExitGroup}
        style={{ cursor: screen === 'home' ? 'default' : 'pointer' }}
        title="RideSync Home"
      >
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#000',
          fontWeight: 'bold',
          fontSize: '1.2rem'
        }}>
          RS
        </div>
      </div>

      {/* Navigation and Content Drawers */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', flex: 1, justifyContent: 'center' }}>
        <button 
          onClick={() => screen !== 'home' && onExitGroup()}
          className={`toolbar-btn ${screen === 'home' ? 'active' : ''}`}
          title="Dashboard Home"
        >
          <Home size={18} />
          <span className="toolbar-tooltip">Dashboard Home</span>
        </button>

        <button 
          onClick={() => onTabChange(activeTab === 'groups' ? null : 'groups')}
          className={`toolbar-btn ${activeTab === 'groups' ? 'active' : ''}`}
        >
          <Folder size={18} />
          <span className="toolbar-tooltip">Joined Groups</span>
        </button>

        <button 
          onClick={() => onTabChange(activeTab === 'utilities' ? null : 'utilities')}
          className={`toolbar-btn ${activeTab === 'utilities' ? 'active' : ''}`}
        >
          <Compass size={18} />
          <span className="toolbar-tooltip">Biker Utilities</span>
        </button>

        <button 
          onClick={() => onTabChange(activeTab === 'emergency' ? null : 'emergency')}
          className={`toolbar-btn ${activeTab === 'emergency' ? 'active' : ''} toolbar-btn-danger`}
          style={{
            borderColor: activeTab === 'emergency' ? 'transparent' : 'rgba(255, 51, 102, 0.25)',
            background: activeTab === 'emergency' ? 'linear-gradient(135deg, var(--accent-red), #d90429)' : 'rgba(255, 51, 102, 0.05)'
          }}
        >
          <ShieldAlert size={18} />
          <span className="toolbar-tooltip" style={{ color: 'var(--accent-red)' }}>Emergency SOS</span>
        </button>

        <button 
          onClick={() => onTabChange(activeTab === 'settings' ? null : 'settings')}
          className={`toolbar-btn ${activeTab === 'settings' ? 'active' : ''}`}
        >
          <Palette size={18} />
          <span className="toolbar-tooltip">Aesthetics / Themes</span>
        </button>
      </div>

      {/* Bottom Toggles (Only enabled during active trip dashboard) */}
      {screen === 'trip' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.2rem' }}>
          <button 
            onClick={onToggleRiders}
            className={`toolbar-btn ${ridersVisible ? 'active' : ''}`}
            title="Toggle Riders Roster"
          >
            <Users size={18} />
            <span className="toolbar-tooltip">Toggle Roster Panel</span>
          </button>

          <button 
            onClick={onToggleChat}
            className={`toolbar-btn ${chatVisible ? 'active' : ''}`}
            title="Toggle Group Chat"
          >
            <MessageSquare size={18} />
            <span className="toolbar-tooltip">Toggle Chat Panel</span>
          </button>
        </div>
      )}
    </div>
  );
}
