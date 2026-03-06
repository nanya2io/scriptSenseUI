import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Folder, Zap, LayoutDashboard, Database, Activity, Sparkles, ArrowRight } from 'lucide-react';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <PageTemplate>
            <div className="max-w-[1400px] mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                {/* ── Hero Segment ────────────────── */}
                <div className="relative overflow-hidden p-12 md:p-24 bg-skin-card border-2 border-skin-border/50 rounded-[4rem] flex flex-col items-center text-center space-y-10 group shadow-lg">
                    {/* Animated Background Orbs */}
                    <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-skin-accent/5 blur-[120px] rounded-full -translate-y-1/2 group-hover:bg-skin-accent/10 transition-all duration-1000" />
                    <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-skin-accent/5 blur-[100px] rounded-full translate-y-1/2 group-hover:bg-skin-accent/10 transition-all duration-1000" />

                    <div className="relative space-y-6">
                        <div className="flex items-center justify-center gap-6 mb-2">
                            <div className="w-16 h-px bg-gradient-to-r from-transparent via-skin-accent to-transparent opacity-30" />
                            <span className="text-[11px] font-bold uppercase tracking-[0.6em] text-skin-accent">ScriptSense v3</span>
                            <div className="w-16 h-px bg-gradient-to-l from-transparent via-skin-accent to-transparent opacity-30" />
                        </div>
                        <h1 className="text-5xl md:text-8xl font-bold text-skin-text tracking-tighter leading-none">
                            Script<span className="text-skin-accent">Sense</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-sm md:text-lg font-medium text-skin-muted/80 leading-relaxed">
                            AI-Powered Handwriting Recognition & Grading
                        </p>
                    </div>

                    <div className="relative flex items-center gap-8">
                        <div className="flex -space-x-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-skin-page flex items-center justify-center shadow-2xl overflow-hidden hover:scale-110 transition-transform">
                                    <div className="w-full h-full bg-gradient-to-br from-skin-accent/20 to-skin-accent/5" />
                                </div>
                            ))}
                        </div>
                        <div className="h-8 w-px bg-skin-border/30" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-skin-muted opacity-60">System Live</span>
                        <div className="px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-full">
                            <div className="flex items-center gap-2.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Database Connected</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Workspace Hub ────────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Folder Access */}
                    <div
                        onClick={() => navigate('/subjects')}
                        className="group relative p-12 bg-skin-card border-2 border-skin-border/50 rounded-[4rem] hover:border-skin-accent transition-all cursor-pointer overflow-hidden shadow-sm hover:shadow-lg active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:scale-125 group-hover:opacity-10 transition-all duration-700">
                            <Database className="w-48 h-48" />
                        </div>

                        <div className="relative space-y-10">
                            <div className="flex items-center justify-between">
                                <div className="p-6 bg-skin-accent text-skin-page rounded-2xl shadow-lg group-hover:rotate-6 transition-transform border-b-4 border-skin-accent-dark/20">
                                    <Folder className="w-8 h-8" />
                                </div>
                                <ArrowRight className="w-8 h-8 text-skin-muted group-hover:text-skin-accent group-hover:translate-x-3 transition-all" />
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-3xl font-bold text-skin-text tracking-tighter">Subject Folder <span className="text-skin-accent">Dashboard</span></h2>
                                <p className="text-[14px] text-skin-muted leading-relaxed group-hover:text-skin-text transition-colors">
                                    Manage your classes, subjects, and all evaluation documents in one place.
                                </p>
                            </div>

                            <div className="pt-6 flex items-center gap-6 border-t border-skin-border/30">
                                <div className="flex items-center gap-3 px-4 py-2 bg-skin-accent/5 border border-skin-accent/10 rounded-full">
                                    <Sparkles className="w-4 h-4 text-skin-accent" />
                                    <span className="text-[9px] font-bold uppercase tracking-widest text-skin-accent">Secure Storage</span>
                                </div>
                                <span className="text-[9px] font-bold uppercase tracking-widest text-skin-muted opacity-40">Sync: Active</span>
                            </div>
                        </div>
                    </div>

                    {/* Results Access */}
                    <div
                        onClick={() => navigate('/results')}
                        className="group relative p-12 bg-skin-card border-2 border-skin-border/50 rounded-[4rem] hover:border-skin-accent transition-all cursor-pointer overflow-hidden shadow-sm hover:shadow-lg active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:scale-125 group-hover:opacity-10 transition-all duration-700">
                            <Activity className="w-48 h-48" />
                        </div>

                        <div className="relative space-y-10">
                            <div className="flex items-center justify-between">
                                <div className="p-6 bg-skin-accent/5 text-skin-accent rounded-2xl group-hover:bg-skin-accent group-hover:text-skin-page transition-all group-hover:-rotate-6 border-b-4 border-skin-accent/5 shadow-sm">
                                    <GraduationCap className="w-8 h-8" />
                                </div>
                                <ArrowRight className="w-8 h-8 text-skin-muted group-hover:text-skin-accent group-hover:translate-x-3 transition-all" />
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-3xl font-bold text-skin-text tracking-tighter">Results <span className="text-skin-accent">Library</span></h2>
                                <p className="text-[14px] text-skin-muted leading-relaxed group-hover:text-skin-text transition-colors">
                                    View scores, track student progress, and export marks cards for each subject.
                                </p>
                            </div>

                            <div className="pt-6 flex items-center gap-6 border-t border-skin-border/30">
                                <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-full text-emerald-500">
                                    <Zap className="w-4 h-4" />
                                    <span className="text-[9px] font-bold uppercase tracking-widest">Live Core</span>
                                </div>
                                <span className="text-[9px] font-bold uppercase tracking-widest text-skin-muted opacity-40">Inference: 0.2s</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Footer Stats ────────────────── */}
                <div className="flex flex-wrap items-center justify-center gap-12 px-12 py-8 bg-skin-accent/5 rounded-[2.5rem] border border-skin-border/50">
                    <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-skin-text">0.2s</span>
                        <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-skin-accent">Inference Latency</span>
                    </div>
                    <div className="w-px h-8 bg-skin-border/50 hidden md:block" />
                    <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-skin-text">99.8%</span>
                        <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-skin-accent">Extraction Confidence</span>
                    </div>
                    <div className="w-px h-8 bg-skin-border/50 hidden md:block" />
                    <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-skin-text">Zero</span>
                        <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-skin-accent">Human Intervention</span>
                    </div>
                </div>
            </div>
        </PageTemplate>
    );
};

export default HomePage;
