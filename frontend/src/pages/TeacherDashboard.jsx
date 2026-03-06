import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen, FileText,
    AlertCircle, ChevronRight, GraduationCap,
    TrendingUp, CheckCircle2, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTeacherSubjects, getTeacherScripts } from '../services/api';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';

const STATUS_BADGE = {
    UPLOADED: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-200' },
    pending: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-200' },
    FIRST_DONE: { label: 'Evaluated', color: 'bg-green-500/10 text-green-600 border-green-200' },
    SECOND_DONE: { label: 'Finalised', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
    evaluated: { label: 'Evaluated', color: 'bg-green-500/10 text-green-600 border-green-200' },
};

export default function TeacherDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [scripts, setScripts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scriptsLoading, setScriptsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadSubjects();
    }, []);

    const loadSubjects = async () => {
        setLoading(true);
        try {
            const data = await getTeacherSubjects(user?.id);
            setSubjects(data.subjects || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load subjects');
        } finally {
            setLoading(false);
        }
    };

    const selectSubject = async (subject) => {
        setSelectedSubject(subject);
        setScriptsLoading(true);
        setScripts([]);
        try {
            const data = await getTeacherScripts(subject.id, user?.id);
            setScripts(data.scripts || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load scripts');
        } finally {
            setScriptsLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const badge = (status) => {
        const b = STATUS_BADGE[status] || { label: status, color: 'bg-gray-100 text-gray-600 border-gray-200' };
        return (
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${b.color}`}>
                {b.label}
            </span>
        );
    };

    return (
        <PageTemplate>
            <div className="max-w-7xl mx-auto space-y-8 pb-10">

                {/* ── Welcome Hero ────────────────────────────── */}
                <CardWrapper className="relative overflow-hidden border border-skin-border bg-skin-card p-12 group shadow-sm">
                    <div className="relative z-10 space-y-4">
                        <div className="inline-flex items-center gap-2 bg-skin-accent/10 border border-skin-accent/20 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-skin-accent">
                            Teacher Dashboard
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-skin-text tracking-tighter mb-4">
                            Welcome back, <span className="text-skin-accent">{user?.name}</span>
                        </h2>
                        <p className="text-skin-muted max-w-lg font-bold uppercase tracking-widest text-sm opacity-60 leading-relaxed">
                            You've evaluated <span className="text-skin-text">{subjects.reduce((acc, s) => acc + (s.stats?.evaluated_by_me || 0), 0)} scripts</span> across {subjects.length} subjects.
                        </p>
                    </div>

                    {/* Floating Stats - Subtle Matte */}
                    <div className="absolute right-12 top-1/2 -translate-y-1/2 hidden lg:flex gap-6">
                        <div className="bg-skin-card p-6 rounded-[2.5rem] shadow-sm border border-skin-border w-40">
                            <TrendingUp className="w-6 h-6 text-blue-400 mb-3" />
                            <p className="text-3xl font-bold text-skin-text tracking-tighter">{subjects.length}</p>
                            <p className="text-[10px] text-skin-muted font-bold uppercase tracking-[0.35em] opacity-50">Subjects</p>
                        </div>
                        <div className="bg-skin-accent p-6 rounded-[2.5rem] shadow-md w-40 translate-y-10">
                            <CheckCircle2 className="w-6 h-6 text-skin-page mb-3" />
                            <p className="text-3xl font-bold text-skin-page tracking-tighter">{subjects.reduce((acc, s) => acc + (s.stats?.total || 0), 0)}</p>
                            <p className="text-[10px] text-skin-page/80 font-bold uppercase tracking-[0.35em]">Total Scripts</p>
                        </div>
                    </div>
                </CardWrapper>

                {error && (
                    <div className="flex items-center gap-2 bg-red-500/10 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm font-medium shadow-sm animate-shake">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                        <button onClick={() => setError('')} className="ml-auto hover:text-red-800 transition-colors">✕</button>
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* ── Module List (Sidebar Style) ─────────────── */}
                    <div className="lg:w-80 flex-shrink-0 space-y-4">
                        <h3 className="text-sm font-bold text-skin-muted uppercase tracking-widest ml-1">Assigned Subjects</h3>
                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => <div key={i} className="h-24 bg-skin-card rounded-2xl animate-pulse border border-skin-border" />)}
                            </div>
                        ) : subjects.length === 0 ? (
                            <CardWrapper className="text-center py-10 opacity-60">
                                <BookOpen className="w-8 h-8 mx-auto mb-3 text-skin-muted" />
                                <p className="text-sm font-bold text-skin-muted">No subjects assigned.</p>
                            </CardWrapper>
                        ) : (
                            <div className="space-y-3">
                                {subjects.map(s => (
                                    <button
                                        key={s.id}
                                        onClick={() => selectSubject(s)}
                                        className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 group ${selectedSubject?.id === s.id
                                            ? 'bg-skin-card border-skin-accent shadow-lg shadow-skin-accent/10 translate-x-1'
                                            : 'bg-transparent border-skin-border hover:border-skin-accent/50 hover:bg-skin-card/50'
                                            }`}
                                    >
                                        <p className={`font-bold transition-colors ${selectedSubject?.id === s.id ? 'text-skin-accent' : 'text-skin-text group-hover:text-skin-accent'}`}>{s.name}</p>
                                        <p className="text-[10px] text-skin-muted font-bold uppercase tracking-widest mt-1">{s.academic_year}</p>

                                        <div className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter text-skin-muted">
                                            <span>Progress</span>
                                            <span>{s.stats?.evaluated_by_me || 0} / {s.stats?.total || 0}</span>
                                        </div>
                                        <div className="mt-1.5 h-1 bg-skin-page border border-skin-border rounded-full overflow-hidden">
                                            <div
                                                className="bg-skin-accent h-full rounded-full transition-all duration-700"
                                                style={{ width: `${s.stats?.total ? (s.stats.evaluated_by_me / s.stats.total) * 100 : 0}%` }}
                                            />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Scripts Explorer ────────────────────────── */}
                    <div className="flex-1">
                        {!selectedSubject ? (
                            <CardWrapper className="h-[400px] flex flex-col items-center justify-center text-center border-dashed border-2 opacity-60">
                                <div className="p-4 rounded-full bg-skin-page mb-4">
                                    <BookOpen className="w-8 h-8 text-skin-muted" />
                                </div>
                                <h4 className="text-lg font-bold text-skin-text">Select a Subject</h4>
                                <p className="text-sm text-skin-muted max-w-[240px] mt-2 font-medium leading-relaxed">
                                    Choose an assigned subject from the list to start evaluating student scripts.
                                </p>
                            </CardWrapper>
                        ) : (
                            <CardWrapper className="p-0 overflow-hidden">
                                <div className="p-6 border-b border-skin-border bg-skin-page/30 backdrop-blur-sm flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-skin-accent/10 text-skin-accent">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-skin-text leading-none">{selectedSubject.name}</h3>
                                            <p className="text-xs text-skin-muted font-bold uppercase mt-1 tracking-widest">Scripts</p>
                                        </div>
                                    </div>
                                    <div className="px-3 py-1 rounded-lg bg-skin-page border border-skin-border text-[10px] font-bold text-skin-text">
                                        {scripts.length} TOTAL
                                    </div>
                                </div>

                                {scriptsLoading ? (
                                    <div className="p-20 text-center">
                                        <div className="spinner mx-auto mb-4 scale-150" />
                                        <p className="text-sm font-bold text-skin-muted animate-pulse">Loading scripts...</p>
                                    </div>
                                ) : scripts.length === 0 ? (
                                    <div className="p-20 text-center text-skin-muted font-bold tracking-wide">No scripts found for this subject.</div>
                                ) : (
                                    <div className="divide-y divide-skin-border/50">
                                        {scripts.map(script => (
                                            <div key={script.id} className="p-5 flex items-center justify-between hover:bg-skin-page/50 transition-colors group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-skin-page flex items-center justify-center border border-skin-border group-hover:border-skin-accent transition-colors shadow-sm">
                                                        <FileText className="w-4 h-4 text-skin-muted group-hover:text-skin-accent transition-colors" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-skin-text text-base leading-none mb-1.5 group-hover:text-skin-accent transition-colors">{script.student_name}</p>
                                                        <div className="flex gap-3">
                                                            {badge(script.status)}
                                                            {script.roll_number && (
                                                                <span className="text-[10px] text-skin-muted font-black uppercase tracking-tighter mt-0.5">#{script.roll_number}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    {script.teacher_marks !== null && (
                                                        <div className="text-right">
                                                            <p className="text-[10px] text-skin-muted font-bold uppercase tracking-tighter leading-none mb-1">Score</p>
                                                            <p className="text-xl font-bold text-skin-accent leading-none">{script.teacher_marks}</p>
                                                        </div>
                                                    )}

                                                    {script.teacher_marks !== null ? (
                                                        <button
                                                            onClick={() => navigate(`/evaluate/${script.id}`)}
                                                            className="flex items-center gap-2 text-xs font-bold text-skin-muted hover:text-skin-accent border border-skin-border px-4 py-2 rounded-xl bg-skin-page transition-all"
                                                        >
                                                            View Evaluation <ChevronRight className="w-4 h-4" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                sessionStorage.setItem('evaluateFrom', '/teacher');
                                                                navigate(`/evaluate/${script.id}`);
                                                            }}
                                                            className="btn btn-primary px-6 py-2.5 text-xs font-bold rounded-xl shadow-lg shadow-skin-accent/10 flex items-center gap-2"
                                                        >
                                                            Evaluate <ArrowRight className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardWrapper>
                        )}
                    </div>
                </div>
            </div>
        </PageTemplate>
    );
}
