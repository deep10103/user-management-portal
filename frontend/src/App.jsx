import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { useState } from 'react';
import { HiOutlineViewGrid, HiOutlineUser, HiOutlineLogout, HiOutlineMenu, HiOutlineX } from 'react-icons/hi';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

function AppLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: <HiOutlineViewGrid /> },
    { to: '/profile', label: 'Profile', icon: <HiOutlineUser /> }
  ];

  return (
    <>
      <div className="app-bg" />

      {/* Mobile header */}
      <div className="mobile-header">
        <span className="sidebar-brand-text">NetSquare</span>
        <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <HiOutlineX /> : <HiOutlineMenu />}
        </button>
      </div>
      {sidebarOpen && <div className="mobile-overlay visible" onClick={() => setSidebarOpen(false)} />}

      <div className="app-layout">
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">NS</div>
            <span className="sidebar-brand-text">NetSquare</span>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`sidebar-link ${location.pathname === item.to ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="sidebar-footer">
            <button className="sidebar-link" onClick={handleLogout} id="logout-btn">
              <HiOutlineLogout />
              Logout
            </button>
          </div>
        </aside>

        <main className="main-content">{children}</main>
      </div>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <AppLayout><Dashboard /></AppLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <AppLayout><Profile /></AppLayout>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
