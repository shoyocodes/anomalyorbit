import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, Globe, Info, LogOut, Menu, X } from 'lucide-react';
import './Navbar.css';

export default function Navbar({ user, onLogout }) {
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navLinks = [
        { name: 'Dashboard', path: '/', icon: Globe },
        { name: 'Alerts', path: '/alerts', icon: ShieldAlert },
        { name: 'About', path: '/about', icon: Info },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand flex items-center gap-2">
                    <div className="brand-icon-dot"></div>
                    <span className="brand-text">AnomalyOrbit</span>
                </Link>

                <div className="navbar-center desktop-only flex gap-2">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`}
                            >
                                <Icon size={16} />
                                <span>{link.name}</span>
                            </Link>
                        );
                    })}
                </div>

                <div className="navbar-right flex items-center gap-3">
                    {user && (
                        <>
                            <span className="user-badge mono-text text-xs desktop-only">
                                {user.name || user.email}
                            </span>
                            <button className="logout-btn desktop-only" onClick={onLogout} title="Log out">
                                <LogOut size={16} />
                            </button>
                        </>
                    )}
                    <button className="hamburger-btn mobile-only" onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>


            {mobileOpen && (
                <div className="mobile-drawer animate-fade-in">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`mobile-nav-link flex items-center gap-3 ${isActive ? 'active' : ''}`}
                                onClick={() => setMobileOpen(false)}
                            >
                                <Icon size={18} />
                                <span>{link.name}</span>
                            </Link>
                        );
                    })}
                    {user && (
                        <div className="mobile-user-section">
                            <span className="text-muted text-sm">{user.email || user.name}</span>
                            <button className="logout-btn" onClick={onLogout}>
                                <LogOut size={16} />
                                <span>Log out</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}
