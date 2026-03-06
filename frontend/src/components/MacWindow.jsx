import React from 'react';

export default function MacWindow({ children, title = "ScriptSense" }) {
    return (
        <div className="w-full max-w-7xl mx-auto rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-skin-border bg-skin-card transition-all duration-500">
            {/* Mac OS Title Bar */}
            <div className="bg-skin-page/50 backdrop-blur-md border-b border-skin-border px-6 py-4 flex items-center justify-between transition-colors duration-300 relative">
                <div className="flex items-center gap-2.5 relative z-10">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] shadow-inner transition-transform hover:scale-110 cursor-pointer"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E] shadow-inner transition-transform hover:scale-110 cursor-pointer"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-[#28C840] shadow-inner transition-transform hover:scale-110 cursor-pointer"></div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-skin-muted italic opacity-60">
                        {title}
                    </span>
                </div>

                <div className="w-20 relative z-10 flex justify-end">
                    <div className="w-8 h-1.5 bg-skin-border rounded-full opacity-40" />
                </div>
            </div>
            {/* Window Content */}
            <div className="relative bg-skin-page p-1 transition-colors duration-300">
                <div className="rounded-[1.5rem] overflow-hidden">
                    {children}
                </div>
            </div>
        </div>
    );
}
