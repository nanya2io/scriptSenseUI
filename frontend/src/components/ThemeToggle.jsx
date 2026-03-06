import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="relative flex items-center w-16 h-8 rounded-full transition-colors duration-300 bg-skin-pill border border-skin-border focus:outline-none"
            aria-label="Toggle Theme"
        >
            <div className="flex w-full justify-between px-2 text-skin-muted">
                <Moon className="w-4 h-4 relative z-10 mix-blend-difference" />
                <Sun className="w-4 h-4 relative z-10 mix-blend-difference" />
            </div>
            <div
                className={`absolute top-1 w-6 h-6 rounded-full transition-all duration-300 flex items-center justify-center ${theme === 'dark'
                        ? 'left-1 bg-skin-accent shadow-[0_0_10px_var(--accent-glow)]'
                        : 'left-[calc(100%-1.75rem)] bg-skin-accent shadow-sm'
                    }`}
            />
        </button>
    );
}
