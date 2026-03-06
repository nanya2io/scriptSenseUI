import React from 'react';

/**
 * CardWrapper
 * A reusable container that applies the standard card styling used across the app.
 * It adds a background, rounded corners, subtle shadow and border using the
 * Tailwind `skin-` semantic colors so it automatically adapts to light/dark mode.
 */
export default function CardWrapper({ children, className = '' }) {
    return (
        <div className={`bg-skin-card border border-skin-border rounded-[2.5rem] shadow-sm p-8 transition-all hover:shadow-md ${className}`}>
            {children}
        </div>
    );
}
