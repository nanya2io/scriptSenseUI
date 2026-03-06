import React from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

/**
 * PageTemplate
 * Wraps page content with a persistent left sidebar and top navigation.
 * The main content area is scrollable and respects the dark/light theme.
 */
export default function PageTemplate({ children }) {
    return (
        <div className="flex min-h-screen bg-skin-page overflow-x-hidden">
            {/* Sidebar - Fixed width */}
            <div className="hidden lg:block w-72 h-screen fixed left-0 top-0 z-50">
                <Sidebar />
            </div>

            {/* Main area - Balanced padding (pl and pr) to ensure true viewport centering for max-w-7xl */}
            <div className="flex-1 lg:pl-72 lg:pr-72 flex flex-col items-center w-full">
                <div className="w-full max-w-7xl px-8">
                    <TopNav />
                    <main className="py-10 animate-in fade-in duration-500">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
