import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, GraduationCap, Download, Users, ChevronDown, ChevronUp, BarChart3, Loader, Search, FileDown, TrendingUp, Filter } from 'lucide-react';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';
import { getSubjects, getSubjectResults, exportSubjectMarks } from '../services/api';

const ResultsPage = () => {
    const [subjects, setSubjects] = useState([]);
    const [expandedSubject, setExpandedSubject] = useState(null);
    const [results, setResults] = useState({});
    const [loading, setLoading] = useState(true);
    const [loadingResults, setLoadingResults] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadSubjects();
    }, []);

    const loadSubjects = async () => {
        try {
            const data = await getSubjects();
            setSubjects(data.subjects || []);
        } catch (err) {
            console.error('Failed to load subjects:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleSubject = async (subjectId) => {
        if (expandedSubject === subjectId) {
            setExpandedSubject(null);
            return;
        }
        setExpandedSubject(subjectId);

        if (!results[subjectId]) {
            setLoadingResults(subjectId);
            try {
                const data = await getSubjectResults(subjectId);
                if (data.success) {
                    setResults(prev => ({ ...prev, [subjectId]: data }));
                }
            } catch (err) {
                console.error('Failed to load results:', err);
            } finally {
                setLoadingResults(null);
            }
        }
    };

    const handleExport = async (e, subjectId) => {
        e.stopPropagation();
        try {
            await exportSubjectMarks(subjectId);
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const getGradeColor = (pct) => {
        if (pct >= 80) return 'text-emerald-500';
        if (pct >= 60) return 'text-blue-500';
        if (pct >= 40) return 'text-skin-accent';
        return 'text-rose-500';
    };

    const getStatusBadge = (status) => {
        if (status === 'evaluated') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Evaluated
                </span>
            );
        }
        return (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-skin-accent/10 border border-skin-accent/20 text-[10px] font-black uppercase tracking-widest text-skin-accent">
                <div className="w-1.5 h-1.5 rounded-full bg-skin-accent" />
                Pending
            </span>
        );
    };

    const filteredSubjects = subjects.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.class_name && s.class_name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <PageTemplate>
            <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-skin-accent text-skin-page rounded-[1.5rem] shadow-2xl shadow-skin-accent/30 border-b-4 border-skin-accent-dark/20 animate-pulse">
                                <BarChart3 className="w-8 h-8" />
                            </div>
                            <h2 className="text-5xl font-bold text-skin-text tracking-tighter uppercase">Results <span className="text-skin-accent">Library</span></h2>
                        </div>
                        <p className="text-[11px] font-bold text-skin-muted/60 uppercase tracking-[0.4em] ml-2">View scores and track student progress by subject</p>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
                        <div className="flex-1 max-w-2xl relative">
                            <div className="relative flex items-center">
                                <Search className="absolute left-5 w-6 h-6 text-skin-muted z-10" />
                                <input
                                    type="text"
                                    placeholder="Search Results..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-14 pr-8 py-4 bg-skin-card border-2 border-skin-border rounded-[1.5rem] text-[10px] font-bold uppercase tracking-widest outline-none focus:border-skin-accent focus:bg-skin-card transition-all w-full md:w-80 shadow-sm"
                                />
                            </div>
                        </div>
                        <button className="p-4 bg-skin-card border-2 border-skin-border rounded-[1.5rem] text-skin-muted hover:border-skin-accent hover:text-skin-accent transition-all shadow-sm">
                            <Filter className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* ── Subjects Space ────────────────── */}
                <div className="space-y-4">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20 space-y-4">
                            <Loader className="w-10 h-10 text-skin-accent animate-spin" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-skin-muted">Loading Subjects...</p>
                        </div>
                    ) : subjects.length === 0 ? (
                        <CardWrapper className="flex flex-col items-center justify-center p-20 text-center opacity-40">
                            <GraduationCap className="w-16 h-16 text-skin-muted mb-4" />
                            <h4 className="text-sm font-black uppercase tracking-widest text-skin-muted">No Subjects Found</h4>
                            <p className="text-[10px] font-bold mt-2 uppercase">Create subjects from the dashboard</p>
                        </CardWrapper>
                    ) : (
                        filteredSubjects.map(subject => {
                            const isExpanded = expandedSubject === subject.id;
                            const subjectResults = results[subject.id];
                            const isLoading = loadingResults === subject.id;

                            return (
                                <div key={subject.id} className="group">
                                    <div
                                        onClick={() => toggleSubject(subject.id)}
                                        className={`p-8 flex items-center justify-between border-b border-skin-border ${index % 2 === 0 ? 'bg-skin-accent-1' : 'bg-skin-accent-2'} ${isExpanded ? 'rounded-t-[3rem]' : 'rounded-[3rem]'} transition-all cursor-pointer relative overflow-hidden`}
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-skin-accent shadow-sm border border-skin-border/30">
                                                <GraduationCap className="w-10 h-10" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-3xl font-bold text-skin-text tracking-tighter uppercase">{subject.name}</h3>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.3em] opacity-60">{subject.class_name || 'Unclassified'}</span>
                                                    <div className="w-1.5 h-1.5 rounded-full bg-skin-border/50" />
                                                    <span className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.3em] opacity-40">{subject.academic_year || 'Current Cycle'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <button
                                                onClick={(e) => handleExport(e, subject.id)}
                                                className="flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 hover:scale-105 transition-all italic border-b-4 border-emerald-600/20 group/export"
                                            >
                                                <FileDown className="w-4 h-4" />
                                                Export
                                            </button>
                                            <div className={`p-4 rounded-[1.5rem] transition-all transform ${isExpanded ? 'rotate-180 bg-skin-accent text-skin-page' : 'bg-skin-accent/5 text-skin-accent'}`}>
                                                <ChevronDown className="w-6 h-6" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* table detail area */}
                                    {isExpanded && (
                                        <div className="bg-white border-x-2 border-b-2 border-skin-accent rounded-b-[3rem] overflow-hidden animate-in slide-in-from-top-8 duration-700 shadow-2xl shadow-skin-accent/5">
                                            {isLoading ? (
                                                <div className="p-20 flex flex-col items-center gap-6">
                                                    <Loader className="w-10 h-10 text-skin-accent animate-spin" />
                                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-muted italic">Loading Results...</span>
                                                </div>
                                            ) : subjectResults ? (
                                                <div className="flex flex-col">
                                                    {/* stats header */}
                                                    <div className="px-10 py-6 bg-skin-accent/5 border-b border-skin-accent/10 flex flex-wrap items-center gap-12">
                                                        {[
                                                            { icon: Users, val: `${subjectResults.stats.total_students} Students`, color: 'text-skin-text' },
                                                            { icon: CheckCircle, val: `${subjectResults.stats.evaluated} Evaluated`, color: 'text-emerald-500' },
                                                            { icon: Clock, val: `${subjectResults.stats.pending} Pending`, color: 'text-skin-accent' },
                                                            { icon: TrendingUp, val: `Avg: ${subjectResults.stats.average_pct?.toFixed(1) || 0}%`, color: 'text-skin-text' }
                                                        ].map((s, i) => (
                                                            <div key={i} className="flex items-center gap-3">
                                                                <s.icon className={`w-5 h-5 ${s.color}`} />
                                                                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${s.color} italic`}>{s.val}</span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* matrix table */}
                                                    <div className="overflow-x-auto custom-scrollbar">
                                                        <table className="w-full text-left border-collapse">
                                                            <thead>
                                                                <tr className="bg-skin-page/20 text-[10px] font-black uppercase tracking-[0.3em] text-skin-muted border-b border-skin-border/50">
                                                                    <th className="px-10 py-6 sticky left-0 bg-white z-20 italic">Name / Roll No</th>
                                                                    {subjectResults.questions.map(q => (
                                                                        <th key={q} className="px-6 py-6 text-center font-black italic">Q{q}</th>
                                                                    ))}
                                                                    <th className="px-8 py-6 text-center italic">Total</th>
                                                                    <th className="px-8 py-6 text-center italic">%</th>
                                                                    <th className="px-10 py-6 text-right italic">Status</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-skin-border/30">
                                                                {subjectResults.students.map((student) => (
                                                                    <tr key={student.id} className="hover:bg-skin-accent/5 transition-colors group/row">
                                                                        <td className="px-10 py-6 sticky left-0 bg-white z-10 border-r border-skin-border/10 group-hover/row:bg-skin-accent/10 transition-colors">
                                                                            <div className="flex flex-col">
                                                                                <span className="text-sm font-black text-skin-text italic uppercase tracking-tighter">{student.name}</span>
                                                                                <span className="text-[9px] font-black text-skin-muted uppercase tracking-[0.3em] opacity-40">Roll Number: {student.roll_number}</span>
                                                                            </div>
                                                                        </td>
                                                                        {subjectResults.questions.map(q => {
                                                                            const mark = student.marks[q];
                                                                            return (
                                                                                <td key={q} className="px-6 py-6 text-center font-mono text-[11px] font-black">
                                                                                    {mark ? (
                                                                                        <span className="text-skin-text opacity-90">{mark.awarded}</span>
                                                                                    ) : (
                                                                                        <span className="text-skin-muted/20">--</span>
                                                                                    )}
                                                                                </td>
                                                                            );
                                                                        })}
                                                                        <td className="px-8 py-6 text-center font-black text-sm text-skin-text italic">
                                                                            {student.total_awarded} / {student.total_max}
                                                                        </td>
                                                                        <td className={`px-8 py-6 text-center text-lg font-black italic ${getGradeColor(student.percentage)}`}>
                                                                            {student.percentage}%
                                                                        </td>
                                                                        <td className="px-10 py-6 text-right">
                                                                            <div className="flex justify-end">
                                                                                {getStatusBadge(student.status)}
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="p-20 text-center text-skin-muted opacity-30 italic">
                                                    <Users className="w-16 h-16 mx-auto mb-6" />
                                                    <p className="text-[12px] font-black uppercase tracking-[0.5em]">No Students Found</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </PageTemplate>
    );
};

export default ResultsPage;
