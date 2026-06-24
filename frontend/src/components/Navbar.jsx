import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import api from '../api/axiosInstance';
import { Bell, Search, LayoutDashboard, LogOut, CheckCircle2, ChevronDown, Sun, Moon } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false); 

  // --- DARK MODE STATE ---
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  useEffect(() => {
    if (socket) {
      socket.on('new_notification', (newNotif) => {
        setNotifications((prev) => [newNotif, ...prev]);
        toast.success(newNotif.message, { icon: '🔔' });
      });
      return () => socket.off('new_notification');
    }
  }, [socket]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  const handleMarkAsRead = async (id, projectId) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
      setShowNotifDropdown(false);
      if (projectId) navigate(`/board/${projectId}`);
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <aside style={{ width: 'var(--sidebar-width)', background: 'var(--bg-surface)', borderRight: '1px solid var(--border)', position: 'fixed', height: '100vh', top: 0, left: 0, padding: '24px 16px', display: 'flex', flexDirection: 'column', zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', padding: '0 8px' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 color="white" size={20} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>VelocityBoard</h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: 'var(--radius-md)', textDecoration: 'none', background: location.pathname === '/dashboard' ? 'var(--primary-light)' : 'transparent', color: location.pathname === '/dashboard' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '500', transition: 'background-color 0.3s ease' }}>
            <LayoutDashboard size={20} /> Dashboard
          </Link>
        </nav>
      </aside>

      <header style={{ position: 'fixed', top: 0, left: 'var(--sidebar-width)', right: 0, height: 'var(--topbar-height)', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 32px', zIndex: 40 }}>
        
        {/* Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-base)', padding: '8px 16px', borderRadius: 'var(--radius-lg)', width: '300px', border: '1px solid var(--border)' }}>
          <Search size={18} color="var(--text-muted)" style={{ marginRight: '8px' }} />
          <input type="text" placeholder="Search tasks..." style={{ border: 'none', background: 'transparent', color: 'var(--text-main)', outline: 'none', width: '100%', fontSize: '14px' }} />
        </div>

        {/* Right Side Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          
          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', padding: '8px', borderRadius: '50%' }}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? <Moon size={22} /> : <Sun size={22} color="var(--text-main)" />}
          </button>
          
          {/* RESTORED: Notification Bell */}
          <div style={{ position: 'relative' }}>
            <div onClick={() => setShowNotifDropdown(!showNotifDropdown)} style={{ cursor: 'pointer', position: 'relative', padding: '8px' }}>
              <Bell size={24} color={unreadCount > 0 ? "var(--primary)" : "var(--text-muted)"} />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '4px', right: '4px', background: '#EF4444', color: 'white', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                  {unreadCount}
                </span>
              )}
            </div>

            {/* Notification Dropdown */}
            {showNotifDropdown && (
              <div style={{ position: 'absolute', right: 0, top: '50px', width: '340px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-main)' }}>Notifications</span>
                </div>
                <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>You're all caught up! 🎉</div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n._id} onClick={() => handleMarkAsRead(n._id, n.projectId)} style={{ padding: '16px', borderBottom: '1px solid var(--border)', background: n.read ? 'transparent' : 'var(--primary-light)', cursor: 'pointer', display: 'flex', gap: '12px' }}>
                        {!n.read && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', marginTop: '6px' }} />}
                        <div>
                          <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--text-main)', lineHeight: '1.4' }}>{n.message}</p>
                          <small style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{new Date(n.createdAt).toLocaleDateString()}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RESTORED: User Profile Dropdown */}
          <div style={{ position: 'relative' }}>
            <div 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid var(--border)', paddingLeft: '24px', cursor: 'pointer' }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #8B5CF6)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-main)' }}>{user?.name || 'User'}</span>
              </div>
              <ChevronDown size={16} color="var(--text-muted)" />
            </div>

            {/* Profile Dropdown Menu */}
            {showProfileDropdown && (
              <div style={{ position: 'absolute', right: 0, top: '50px', width: '200px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: 'var(--text-main)' }}>{user?.name || 'User'}</p>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{user?.email}</p>
                </div>
                
                <button 
                  onClick={handleLogout} 
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', textAlign: 'left', fontSize: '14px', fontWeight: '500' }}
                >
                  <LogOut size={16} /> Log out
                </button>
              </div>
            )}
          </div>

        </div>
      </header>
    </>
  );
};

export default Navbar;