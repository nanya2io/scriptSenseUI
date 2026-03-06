import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FileText, Brain, Users, Shield, ChevronRight, Zap,
    BookOpen, BarChart2, Lock, CheckCircle, Star, ArrowRight,
    TrendingUp, Award, Globe, Sparkles, Activity, Layers, Cpu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageTemplate from '../components/PageTemplate';

const FEATURES = [
    {
        icon: Brain,
        title: 'AI-Powered Evaluation',
        desc: 'Advanced AI transcribes handwritten answer sheets page-by-page with high accuracy.',
        accent: 'from-skin-accent/20 to-transparent'
    },
    {
        icon: Cpu,
        title: 'Smart OCR Processing',
        desc: 'Automatic question-number detection and answer extraction from complex handwritten scripts.',
        accent: 'from-skin-accent/15 to-transparent'
    },
    {
        icon: Activity,
        title: 'Dual Evaluation Workflow',
        desc: 'First and second evaluators independently assess each script for fair, unbiased marking.',
        accent: 'from-emerald-500/20 to-transparent'
    },
    {
        icon: Shield,
        title: 'Role-Based Access',
        desc: 'Custodians, Teachers, and External Evaluators each have a dedicated secure workspace.',
        accent: 'from-amber-500/20 to-transparent'
    },
    {
        icon: BarChart2,
        title: 'Instant Results',
        desc: 'Consolidated marks, evaluator remarks, and CSV export at the click of a button.',
        accent: 'from-blue-500/20 to-transparent'
    },
    {
        icon: Shield,
        title: 'Secure & Private',
        desc: 'JWT-based authentication with session auto-expiry keeps your data protected.',
        accent: 'from-rose-500/20 to-transparent'
    },
];

const ROLES = [
    {
        icon: Shield,
        label: 'Custodian',
        points: ['Create & manage subjects', 'Upload answer scripts & papers', 'Assign evaluators by department'],
    },
    {
        icon: BookOpen,
        label: 'Teacher',
        points: ['View allocated subjects', 'Evaluate assigned scripts', 'Submit marks & remarks'],
    },
    {
        icon: Star,
        label: 'External Evaluator',
        points: ['Second-pass evaluation', 'Compare with teacher marks', 'Independent assessment'],
    },
];

function AnimatedCounter({ target, suffix = '' }) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(timer); }
            else setCount(start);
        }, 20);
        return () => clearInterval(timer);
    }, [target]);
    return <span>{count}{suffix}</span>;
}

export default function LandingPage() {
    const navigate = useNavigate();
    const { isAuthenticated, role } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            navigate(role === 'custodian' ? '/custodian' : '/teacher', { replace: true });
        }
    }, [isAuthenticated, role, navigate]);

    return (
        <PageTemplate>
            <div className="max-w-[1400px] mx-auto space-y-24 pb-20 animate-in fade-in duration-1000">

                {/* ── Premium Hero Segment ────────────────────────────── */}
                <section className="relative overflow-hidden p-16 md:p-32 flex flex-col items-center text-center group selection:bg-skin-accent/30">
                    <div className="absolute top-0 right-0 -m-32 w-[800px] h-[800px] bg-skin-accent/15 rounded-full blur-[160px] pointer-events-none group-hover:bg-skin-accent/20 transition-all duration-1000" />
                    <div className="absolute bottom-0 left-0 -m-20 w-[500px] h-[500px] bg-blue-400/5 rounded-full blur-[120px] pointer-events-none" />

                    <div className="relative z-10 max-w-4xl space-y-12">
                        {/* Floating Badge */}
                        <div className="flex justify-center transition-all duration-700 hover:scale-110">
                            <div className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-skin-accent/20 bg-skin-accent/5 backdrop-blur-md shadow-xl group">
                                <Sparkles className="w-4 h-4 text-skin-accent group-hover:rotate-12 transition-transform" />
                                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-skin-accent">
                                    AI-Powered Handwriting Recognition
                                </span>
                            </div>
                        </div>

                        {/* Main Heading with "Graceful" focus */}
                        <div className="text-center space-y-6">
                            <h1 className="text-[8rem] md:text-[6rem] lg:text-[10rem] font-bold text-skin-text leading-[0.8] tracking-[-0.06em] flex flex-col items-center">
                                <span className="opacity-10 scale-90 -mb-4 xl:-mb-8 transition-opacity hover:opacity-20 pointer-events-none">Evaluate</span>
                                <span className="bg-gradient-to-b from-skin-accent via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                                    Scripts
                                </span>
                            </h1>
                            <p className="text-[10px] md:text-[12px] font-bold text-skin-muted uppercase tracking-[0.6em] max-w-2xl mx-auto leading-relaxed opacity-60">
                                ScriptSense automates the entire answer-sheet evaluation pipeline.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-6">
                            <button
                                onClick={() => navigate('/login')}
                                className="group flex items-center justify-center gap-4 bg-skin-accent text-white font-bold uppercase tracking-widest px-14 py-6 rounded-[2.5rem] shadow-xl shadow-skin-accent/20 hover:scale-105 active:scale-95 transition-all w-full sm:w-auto text-sm"
                            >
                                Get Started
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={() => navigate('/register')}
                                className="flex items-center justify-center gap-4 border border-skin-border h-[72px] hover:bg-skin-accent/5 bg-skin-card text-skin-muted hover:text-skin-accent rounded-[2.5rem] font-bold uppercase tracking-[0.3em] px-14 py-6 transition-all w-full sm:w-auto text-[11px]"
                            >
                                Register as Faculty
                            </button>
                        </div>
                    </div>
                </section>

                {/* ── Metrics Grid ───────────────────────────── */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto pb-32">
                    {[
                        { label: 'Pages Processed', value: 10000, suffix: '+', icon: FileText, color: 'text-purple-400' },
                        { label: 'Accuracy Rate', value: 97, suffix: '%', icon: TrendingUp, color: 'text-blue-400' },
                        { label: 'Roles Supported', value: 3, suffix: '', icon: Zap, color: 'text-skin-accent' },
                        { label: 'Evaluations Done', value: 500, suffix: '+', icon: Globe, color: 'text-pink-400' },
                    ].map(stat => (
                        <div key={stat.label} className="p-10 flex flex-col items-center text-center group hover:-translate-y-2 transition-all">
                            <div className={`p-5 rounded-[2rem] bg-skin-page border border-skin-border mb-8 group-hover:scale-110 transition-all ${stat.color} shadow-sm`}>
                                <stat.icon className="w-7 h-7" />
                            </div>
                            <h3 className="text-4xl font-bold text-skin-text mb-2 tracking-tighter">
                                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                            </h3>
                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.4em] opacity-50">{stat.label}</p>
                        </div>
                    ))}
                </section>

                {/* ── Capabilities Header ────────────────────────── */}
                <div className="text-center mb-24">
                    <div className="inline-flex items-center gap-3 bg-skin-accent/10 border border-skin-accent/20 rounded-full px-5 py-2 text-[10px] font-bold uppercase tracking-[0.3em] text-skin-accent mb-8 shadow-sm">
                        Everything you need
                    </div>
                    <h2 className="text-5xl md:text-7xl font-bold text-skin-text tracking-tighter uppercase mb-6">
                        System <span className="text-skin-accent">Capabilities</span>
                    </h2>
                    <p className="text-sm font-bold text-skin-muted/60 uppercase tracking-[0.4em]">End-to-end answer sheet management with AI at every step.</p>
                </div>

                {/* ── Capabilities Grid ───────────────────────────── */}
                <section className="space-y-16">
                    <div className="text-center">
                        <h2 className="text-4xl md:text-6xl font-bold text-skin-text tracking-tighter uppercase">Built for every role</h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-12">
                        {ROLES.map((r, i) => (
                            <div key={r.label} className={`relative p-12 transition-all hover:-translate-y-2 group ${i === 1 ? 'bg-skin-accent/5 rounded-[4rem]' : ''}`}>
                                <div className="mb-10 w-20 h-20 rounded-3xl bg-skin-page border border-skin-border flex items-center justify-center group-hover:rotate-6 transition-transform">
                                    <r.icon className="w-10 h-10 text-skin-accent" />
                                </div>
                                <h3 className="font-bold text-4xl mb-10 text-skin-text tracking-tighter uppercase">{r.label}</h3>
                                <ul className="space-y-6">
                                    {r.points.map(p => (
                                        <li key={p} className="flex items-start gap-5 text-xs font-bold text-skin-muted uppercase tracking-[0.25em] leading-loose">
                                            <div className="mt-1.5 shrink-0 w-2 h-2 rounded-full bg-skin-accent opacity-40" />
                                            {p}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Final CTA Segment ───────────────────────────────── */}
                <section className="relative overflow-hidden p-20 md:p-32 text-center group">
                    <div className="absolute inset-0 bg-skin-accent opacity-5 group-hover:opacity-10 transition-opacity" />

                    <div className="relative space-y-12">
                        <h2 className="text-5xl md:text-8xl font-bold tracking-tighter text-skin-text leading-none">Ready to streamline evaluation?</h2>
                        <p className="text-sm md:text-xl text-skin-muted/70 max-w-xl mx-auto uppercase tracking-[0.4em] font-bold">Join your institution on ScriptSense today.</p>

                        <button
                            onClick={() => navigate('/login')}
                            className="group inline-flex items-center gap-8 bg-skin-accent text-white px-20 py-8 text-2xl font-bold rounded-[3rem] shadow-2xl shadow-skin-accent/30 hover:scale-105 active:scale-95 transition-all uppercase tracking-tighter"
                        >
                            Get Started
                            <ChevronRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
                        </button>
                    </div>
                </section>

                {/* ── Meta Footer ──────────────────────────────────── */}
                <footer className="pt-12 border-t border-skin-border flex flex-col md:flex-row items-center justify-between gap-8 text-skin-muted/60 text-[10px] font-bold uppercase tracking-[0.3em]">
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-skin-accent/10 rounded-lg">
                            <Zap className="w-4 h-4 text-skin-accent" />
                        </div>
                        <span className="font-bold text-skin-text tracking-[0.5em]">ScriptSense // v5.0.0</span>
                    </div>
                    <div className="bg-skin-accent/5 px-6 py-2 rounded-full border border-skin-border/50">
                        © 2026 ScriptSense // AI-Powered Answer Sheet Evaluation
                    </div>
                    <div className="flex gap-10">
                        <span className="hover:text-skin-accent cursor-pointer transition-colors">Privacy</span>
                        <span className="hover:text-skin-accent cursor-pointer transition-colors">Relay</span>
                        <span className="hover:text-skin-accent cursor-pointer transition-colors">Support</span>
                    </div>
                </footer>
            </div>
        </PageTemplate>
    );
}
