import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Settings, User } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ links }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/landing');
    };

    // Role-specific base path
    const getDashboardPath = () => {
        if (!user) return '/landing';
        if (user.role === 'custodian') return '/custodian';
        if (user.role === 'external') return '/external';
        return '/teacher';
    };

    const defaultLinks = [
        { name: 'Dashboard', path: getDashboardPath(), icon: LayoutDashboard },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    const navLinks = links || defaultLinks;

    if (!user) return null;

    return (
        <div className="w-72 bg-white border-r border-skin-border flex flex-col h-screen fixed left-0 top-0 transition-all duration-500 z-50 shadow-[40px_0_100px_rgba(0,0,0,0.03)]">
            {/* Logo Section */}
            <div className="p-10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-skin-accent rounded-2xl flex items-center justify-center text-skin-page font-black text-3xl shadow-2xl shadow-skin-accent/30 border-b-4 border-skin-accent-dark/20 group">
                        <span className="group-hover:rotate-12 transition-transform">S</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-skin-accent flex items-center justify-center text-skin-page">
                            <Zap className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-bold text-skin-accent uppercase tracking-[0.4em] mt-1">ScriptSense Portal</span>
                    </div>
                </div>
            </div>

            {/* Navigation Section */}
            <nav className="flex-1 px-4 space-y-2 overflow-y-auto mt-4">
                <p className="px-6 text-[9px] font-black text-skin-muted/40 uppercase tracking-[0.4em] mb-6 italic">Core Directory</p>
                {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                        <NavLink
                            key={link.name}
                            to={link.path}
                            className={({ isActive }) =>
                                `flex items-center gap-4 px-6 py-4.5 rounded-[2rem] font-bold transition-all duration-300 uppercase tracking-widest text-[10px] ${isActive
                                    ? 'bg-skin-accent text-skin-page shadow-2xl shadow-skin-accent/20 border-b-4 border-skin-accent-dark/20 translate-x-1'
                                    : 'text-skin-muted hover:text-skin-accent hover:bg-skin-accent/5'
                                }`
                            }
                        >
                            <Icon className="w-5 h-5" />
                            <span>{link.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* User Profile & Actions */}
            <div className="p-6 border-t border-skin-border/30 bg-skin-page/5">
                <div className="bg-white rounded-[2rem] p-5 border border-skin-border/50 mb-6 flex items-center gap-4 shadow-sm">
                    <div className="w-11 h-11 rounded-2xl bg-skin-accent/10 flex items-center justify-center text-skin-accent border border-skin-accent/10">
                        <User className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-bold text-skin-text truncate uppercase">{user.name}</p>
                        <p className="text-[9px] font-bold text-skin-accent uppercase tracking-[0.2em] opacity-60">{user.role}</p>
                    </div>
                </div>

                <div className="px-4 pb-4 flex items-center justify-between">
                    <span className="text-[10px] font-black text-skin-muted uppercase tracking-widest">Theme Mode</span>
                    <ThemeToggle />
                </div>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-3 py-4.5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] italic text-skin-muted hover:text-red-500 hover:bg-red-500/5 transition-all duration-300 border border-transparent hover:border-red-500/20"
                >
                    Archive Exit
                </button>
            </div>
        </div>
    );
}
