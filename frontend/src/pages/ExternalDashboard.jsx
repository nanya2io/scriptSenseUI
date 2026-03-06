import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen, FileText,
    AlertCircle, X, EyeOff, Shield, Clock, CheckCircle2, Search, ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getExternalSubjects, getExternalScripts } from '../services/api';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';

const STATUS_BADGE = {
    FIRST_DONE: { label: 'Ready for 2nd Eval', color: 'bg-yellow-900/50 text-yellow-300 border-yellow-700/50' },
    SECOND_DONE: { label: 'Completed', color: 'bg-green-900/50 text-green-300 border-green-700/50' },
};

export default function ExternalDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [data, setData] = useState({ modules: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await getExternalSubjects(user.id);
            setData(res);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const modules = data.subjects || data.modules || [];

    // Stats calculation
    const totalScripts = modules.reduce((acc, m) => acc + (m.scripts?.length || 0), 0);
    const pendingScripts = modules.reduce((acc, m) =>
        acc + (m.scripts?.filter(s => s.status === 'Pending Second Evaluation').length || 0), 0
    );
    const completedScripts = modules.reduce((acc, m) =>
        acc + (m.scripts?.filter(s => s.status === 'Completed').length || 0), 0
    );

    const filteredModules = modules.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.class_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <PageTemplate>
            <div className="space-y-8 pb-10">

                {/* ── External Review Hero ───────────────────── */}
                <CardWrapper className="relative overflow-hidden border border-skin-border bg-white p-12 group shadow-[0_20px_50px_rgba(0,0,0,0.02)]">
                    <div className="absolute top-0 right-0 -m-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-indigo-500/15 transition-all duration-1000" />

                    <div className="relative z-10 space-y-4">
                        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-500">
                            External Evaluator Dashboard
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-skin-text tracking-tighter mb-4">
                            Independent <span className="text-indigo-500">Marking</span>
                        </h2>
                        <p className="text-skin-muted max-w-lg font-medium text-sm leading-relaxed">
                            Providing independent evaluation for {modules.length} subjects to ensure academic integrity.
                        </p>
                    </div>

                    <div className="absolute right-12 top-1/2 -translate-y-1/2 hidden lg:flex gap-6">
                        <div className="bg-skin-card p-6 rounded-[2.5rem] shadow-sm border border-skin-border w-44">
                            <Clock className="w-6 h-6 text-orange-400 mb-3" />
                            <p className="text-3xl font-bold text-skin-text tracking-tighter">{pendingScripts}</p>
                            <p className="text-[10px] text-skin-muted font-bold uppercase tracking-[0.35em] opacity-50">Awaiting Review</p>
                        </div>
                        <div className="bg-indigo-500 p-6 rounded-[2.5rem] shadow-lg w-44 translate-y-10">
                            <CheckCircle2 className="w-6 h-6 text-skin-page mb-3" />
                            <p className="text-3xl font-bold text-skin-page tracking-tighter">{completedScripts}</p>
                            <p className="text-[10px] text-skin-page/80 font-bold uppercase tracking-[0.35em]">Audits Finalized</p>
                        </div>
                    </div>
                </CardWrapper>

                {error && (
                    <div className="flex items-center gap-2 bg-red-500/10 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                        <button onClick={() => setError('')} className="ml-auto hover:text-red-800">✕</button>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[1, 2, 4].map(i => (
                            <CardWrapper key={i} className="h-64 animate-pulse bg-skin-card/50" />
                        ))}
                    </div>
                ) : filteredModules.length === 0 ? (
                    <CardWrapper className="h-64 flex flex-col items-center justify-center text-center opacity-40">
                        <Search className="w-12 h-12 mb-4" />
                        <p className="font-bold">No matching modules found.</p>
                    </CardWrapper>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredModules.map(module => {
                            const mPending = module.scripts?.filter(s => s.status === 'Pending Second Evaluation').length || 0;
                            const mTotal = module.scripts?.length || 0;
                            const isDone = mPending === 0 && mTotal > 0;

                            return (
                                <CardWrapper key={module.id} className="p-0 overflow-hidden group hover:shadow-lg transition-all border border-skin-border bg-skin-card rounded-[3rem]">
                                    <div className="p-8">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <h4 className="text-xl font-bold text-skin-text leading-tight group-hover:text-indigo-500 transition-colors uppercase tracking-tight">{module.name}</h4>
                                                <p className="text-[10px] text-skin-muted font-bold uppercase tracking-[0.2em] mt-1 opacity-60">
                                                    {module.class_name || 'All Batches'} • {module.academic_year}
                                                </p>
                                            </div>
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${isDone ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                                                }`}>
                                                {isDone ? 'Reviewed' : `${mPending} Pending`}
                                            </div>
                                        </div>

                                        <div className="space-y-4 mb-8">
                                            <div className="flex justify-between text-[10px] font-bold text-skin-muted uppercase tracking-[0.2em] opacity-60">
                                                <span>Review Progress</span>
                                                <span>{mTotal - mPending}/{mTotal} Scripts</span>
                                            </div>
                                            <div className="h-3 bg-skin-page rounded-full overflow-hidden border border-skin-border/50 p-0.5">
                                                <div
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(79,70,229,0.2)]"
                                                    style={{ width: `${mTotal > 0 ? ((mTotal - mPending) / mTotal) * 100 : 0}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex -space-x-3">
                                                {[1, 2, 3].map(i => (
                                                    <div key={i} className="w-9 h-9 rounded-full bg-skin-page border-2 border-skin-border flex items-center justify-center text-[10px] font-bold text-skin-muted group-hover:border-indigo-500/20 transition-colors shadow-sm">
                                                        {String.fromCharCode(64 + i)}
                                                    </div>
                                                ))}
                                                <div className="w-9 h-9 rounded-full bg-indigo-500/10 border-2 border-skin-border flex items-center justify-center text-[8px] font-bold text-indigo-500 shadow-sm">
                                                    +{mTotal}
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => navigate(`/subjects?subjectId=${module.id}`)}
                                                className="flex items-center gap-2 bg-skin-card border border-skin-border hover:border-indigo-500 hover:text-indigo-500 px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm transition-all active:scale-95"
                                            >
                                                Open Audit <ChevronRight className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </CardWrapper>
                            );
                        })}
                    </div>
                )}
            </div>
        </PageTemplate>
    );
}
