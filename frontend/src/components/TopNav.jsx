import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export default function TopNav() {
    const navigate = useNavigate();

    return (
        <nav className="sticky top-0 z-40 bg-skin-page/80 backdrop-blur-xl border-b border-skin-border/20 px-6 py-4 flex items-center justify-between transition-all duration-500">
            {/* Left side: macOS Traffic Lights */}
            <div className="flex items-center gap-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-[#FF5F57] shadow-sm" />
                <div className="w-3 h-3 rounded-full bg-[#FEBC2E] shadow-sm" />
                <div className="w-3 h-3 rounded-full bg-[#28C840] shadow-sm" />
            </div>

            {/* Centered Navigation Pill */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="flex items-center gap-1.5 px-6 py-2 bg-skin-border/10 border border-skin-border/20 rounded-full backdrop-blur-md pointer-events-auto shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-skin-accent/40 animate-pulse" />
                    <div className="flex items-center gap-4 px-2">
                        <NavLink to="/landing" className={({ isActive }) => `text-[10px] font-bold uppercase tracking-[0.25em] transition-all hover:text-skin-accent ${isActive ? 'text-skin-accent' : 'text-skin-muted'}`}>Home</NavLink>
                        <NavLink to="/subjects" className={({ isActive }) => `text-[10px] font-bold uppercase tracking-[0.25em] transition-all hover:text-skin-accent ${isActive ? 'text-skin-accent' : 'text-skin-muted'}`}>Subjects</NavLink>
                        <NavLink to="/results" className={({ isActive }) => `text-[10px] font-bold uppercase tracking-[0.25em] transition-all hover:text-skin-accent ${isActive ? 'text-skin-accent' : 'text-skin-muted'}`}>Results</NavLink>
                    </div>
                    <div className="text-[10px] font-bold text-skin-muted/40 uppercase tracking-widest pl-4 border-l border-skin-border/20">ScriptSense</div>
                    <div className="w-2 h-2 rounded-full bg-green-500/50" />
                </div>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-6 relative z-10">
                <div className="hidden sm:flex flex-col items-end">
                    <span className="text-[9px] font-bold text-skin-muted/40 uppercase tracking-[0.3em]">System Status</span>
                    <ThemeToggle />
                </div>

                <button
                    onClick={() => navigate('/login')}
                    className="bg-skin-accent text-skin-page px-8 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-[0.25em] hover:scale-105 active:scale-95 transition-all shadow-lg shadow-skin-accent/20"
                >
                    Sign In
                </button>
            </div>
        </nav>
    );
}
