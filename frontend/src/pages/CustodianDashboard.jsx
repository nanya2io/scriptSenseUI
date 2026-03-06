import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users, BookOpen, Plus, UserCheck, ChevronDown,
    AlertCircle, CheckCircle2, Clock, Shield, X, Save, FolderOpen, Trash2,
    TrendingUp, LayoutGrid, Users2, Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    getSubjects, createSubject, getFacultyList, assignEvaluators,
    deleteSubject
} from '../services/api';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';

export default function CustodianDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [subjects, setSubjects] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedDept, setSelectedDept] = useState('All');
    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [newSubject, setNewSubject] = useState({
        name: '', className: '', academicYear: '',
        firstEvaluatorId: '', secondEvaluatorId: ''
    });

    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const [assignModal, setAssignModal] = useState(null);
    const [assignForm, setAssignForm] = useState({ firstEvaluatorId: '', secondEvaluatorId: '' });
    const [assigning, setAssigning] = useState(false);
    const [assignDeptFilter, setAssignDeptFilter] = useState('All');
    const [assignError, setAssignError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [subjectsData, facultyData] = await Promise.all([
                getSubjects(),
                getFacultyList(user?.id)
            ]);
            setSubjects(subjectsData.subjects || []);
            setFaculty(facultyData.faculty || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const departments = useMemo(() => {
        const depts = faculty
            .map(f => f.department)
            .filter(Boolean);
        return ['All', ...Array.from(new Set(depts)).sort()];
    }, [faculty]);

    const filteredFaculty = useMemo(() => {
        if (selectedDept === 'All') return faculty;
        return faculty.filter(f => f.department === selectedDept);
    }, [faculty, selectedDept]);

    const handleCreateSubject = async (e) => {
        e.preventDefault();
        if (!newSubject.name.trim()) return;
        if (
            newSubject.firstEvaluatorId &&
            newSubject.secondEvaluatorId &&
            newSubject.firstEvaluatorId === newSubject.secondEvaluatorId
        ) {
            setError('First and Second Evaluator cannot be the same person.');
            return;
        }
        setCreating(true);
        try {
            await createSubject(
                newSubject.name,
                newSubject.className,
                newSubject.academicYear,
                newSubject.firstEvaluatorId || null,
                newSubject.secondEvaluatorId || null,
                user.id
            );
            setShowCreate(false);
            setNewSubject({ name: '', className: '', academicYear: '', firstEvaluatorId: '', secondEvaluatorId: '' });
            await loadData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create subject');
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteSubject = async () => {
        if (!deleteConfirm) return;
        setDeleting(true);
        try {
            await deleteSubject(deleteConfirm.id);
            setDeleteConfirm(null);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete subject');
        } finally {
            setDeleting(false);
        }
    };

    const openAssignModal = (subject) => {
        setAssignModal(subject);
        setAssignForm({
            firstEvaluatorId: subject.first_evaluator_id || '',
            secondEvaluatorId: subject.second_evaluator_id || ''
        });
        setAssignDeptFilter('All');
        setAssignError('');
    };

    const handleAssignEvaluators = async (e) => {
        e.preventDefault();
        if (
            assignForm.firstEvaluatorId &&
            assignForm.secondEvaluatorId &&
            assignForm.firstEvaluatorId === assignForm.secondEvaluatorId
        ) {
            setAssignError('First and Second Evaluator cannot be the same person.');
            return;
        }
        setAssignError('');
        setAssigning(true);
        try {
            await assignEvaluators(
                assignModal.id,
                assignForm.firstEvaluatorId || null,
                assignForm.secondEvaluatorId || null
            );
            setAssignModal(null);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to assign evaluators');
        } finally {
            setAssigning(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <PageTemplate>
            <div className="space-y-8 pb-10">

                {/* ── Overview Hero ──────────────────────────── */}
                <CardWrapper className="relative overflow-hidden border border-skin-border bg-white p-12 group shadow-[0_20px_50px_rgba(0,0,0,0.02)]">
                    <div className="absolute top-0 right-0 -m-20 w-80 h-80 bg-skin-accent/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-skin-accent/15 transition-all duration-1000" />

                    <div className="relative z-10 space-y-4">
                        <div className="inline-flex items-center gap-2 bg-skin-accent/10 border border-skin-accent/20 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-skin-accent">
                            Custodian Dashboard
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-skin-text tracking-tighter mb-4">
                            Administration <span className="text-skin-accent">Panel</span>
                        </h2>
                        <p className="text-skin-muted max-w-lg font-bold uppercase tracking-widest text-sm opacity-60 leading-relaxed">
                            Managing <span className="text-skin-text">{subjects.length} subjects</span> and {faculty.length} faculty members.
                        </p>
                    </div>

                    <div className="absolute right-12 top-1/2 -translate-y-1/2 hidden lg:flex gap-6">
                        <div className="bg-skin-card p-6 rounded-[2.5rem] shadow-sm border border-skin-border w-44">
                            <Layers className="w-6 h-6 text-blue-400 mb-3" />
                            <p className="text-3xl font-bold text-skin-text tracking-tighter">{subjects.length}</p>
                            <p className="text-[10px] text-skin-muted font-bold uppercase tracking-[0.35em] opacity-50">Active Subjects</p>
                        </div>
                        <div className="bg-skin-accent p-6 rounded-[2.5rem] shadow-lg w-44 translate-y-10">
                            <Users2 className="w-6 h-6 text-skin-page mb-3" />
                            <p className="text-3xl font-bold text-skin-page tracking-tighter">{faculty.length}</p>
                            <p className="text-[10px] text-skin-page/80 font-bold uppercase tracking-[0.35em]">Faculty Joined</p>
                        </div>
                    </div>
                </CardWrapper>

                {error && (
                    <div className="flex items-center gap-2 bg-red-500/10 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm font-medium shadow-sm">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                        <button onClick={() => setError('')} className="ml-auto hover:text-red-800">✕</button>
                    </div>
                )}

                {/* ── Key Indicators ─────────────────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <CardWrapper className="flex items-center gap-6 p-8 bg-skin-card border border-skin-border rounded-[2.5rem] hover:translate-y-[-4px] transition-all group shadow-sm">
                        <div className="w-14 h-14 rounded-3xl bg-skin-accent/10 flex items-center justify-center text-skin-accent group-hover:bg-skin-accent group-hover:text-skin-page transition-all duration-500">
                            <Shield className="w-7 h-7" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.2em] mb-1 opacity-60">Total Subjects</p>
                            <p className="text-3xl font-bold text-skin-text tracking-tight">{subjects.length}</p>
                        </div>
                    </CardWrapper>

                    <CardWrapper className="flex items-center gap-6 p-8 bg-skin-card border-2 border-skin-accent rounded-[2.5rem] shadow-lg shadow-skin-accent/5 hover:translate-y-[-4px] transition-all group">
                        <div className="w-14 h-14 rounded-3xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500">
                            <CheckCircle2 className="w-7 h-7" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.2em] mb-1 opacity-60">Fully Assigned</p>
                            <p className="text-3xl font-bold text-skin-text tracking-tight">
                                {subjects.filter(s => s.first_evaluator_id && s.second_evaluator_id).length}
                            </p>
                        </div>
                    </CardWrapper>

                    <CardWrapper className="flex items-center gap-6 p-8 bg-skin-card border border-skin-border rounded-[2.5rem] hover:translate-y-[-4px] transition-all group shadow-sm">
                        <div className="w-14 h-14 rounded-3xl bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all duration-500">
                            <AlertCircle className="w-7 h-7" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.2em] mb-1 opacity-60">Pending Assignment</p>
                            <p className="text-3xl font-bold text-skin-text tracking-tight">
                                {subjects.filter(s => !s.first_evaluator_id || !s.second_evaluator_id).length}
                            </p>
                        </div>
                    </CardWrapper>
                </div>

                <div className="grid lg:grid-cols-12 gap-8">
                    {/* ── Faculty Directory ───────────────────────── */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="flex items-center justify-between ml-1">
                            <h3 className="text-sm font-bold text-skin-muted uppercase tracking-widest">Faculty Directory</h3>
                            <button className="text-[10px] font-bold text-skin-accent hover:underline uppercase tracking-tight">View All</button>
                        </div>

                        <CardWrapper className="p-0 overflow-hidden flex flex-col h-[500px]">
                            <div className="p-4 border-b border-skin-border bg-skin-page/20">
                                <select
                                    value={selectedDept}
                                    onChange={e => setSelectedDept(e.target.value)}
                                    className="w-full bg-skin-page border border-skin-border rounded-xl px-4 py-2.5 text-xs font-bold text-skin-text focus:outline-none focus:border-skin-accent appearance-none cursor-pointer"
                                >
                                    {departments.map(d => (
                                        <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                                {filteredFaculty.map(f => (
                                    <div key={f.id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-skin-page border border-transparent transition-all group">
                                        <div className="w-10 h-10 rounded-full bg-skin-accent/10 border border-skin-border flex items-center justify-center text-skin-accent font-bold text-sm group-hover:scale-110 transition-transform">
                                            {f.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-skin-text truncate">{f.name}</p>
                                            <p className="text-[10px] text-skin-muted font-bold uppercase tracking-tighter truncate">{f.department || 'No Dept'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardWrapper>
                    </div>

                    {/* ── Module Management ───────────────────────── */}
                    <div className="lg:col-span-8 space-y-4">
                        <div className="flex items-center justify-between ml-1">
                            <h3 className="text-sm font-bold text-skin-muted uppercase tracking-widest">Active Subjects</h3>
                            <button
                                onClick={() => setShowCreate(true)}
                                className="flex items-center gap-2 bg-skin-accent text-skin-page font-bold text-[10px] uppercase tracking-widest px-4 py-2 rounded-full shadow-lg shadow-skin-accent/20 hover:scale-105 active:scale-95 transition-all"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add Subject
                            </button>
                        </div>

                        <CardWrapper className="p-0 overflow-hidden h-[500px] flex flex-col">
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                                {subjects.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center opacity-40">
                                        <BookOpen className="w-12 h-12 mb-4" />
                                        <p className="font-bold">No subjects created yet.</p>
                                    </div>
                                ) : (
                                    subjects.map(s => (
                                        <div key={s.id} className="bg-skin-page border border-skin-border rounded-3xl p-6 hover:shadow-xl hover:shadow-skin-accent/5 transition-all group">
                                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                                <div>
                                                    <h4 className="text-lg font-bold text-skin-text leading-tight group-hover:text-skin-accent transition-colors">{s.name}</h4>
                                                    <p className="text-[10px] text-skin-muted font-bold uppercase tracking-widest mt-1">
                                                        {s.class_name && `${s.class_name} • `}{s.academic_year}
                                                    </p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => openAssignModal(s)} className="p-2.5 rounded-2xl bg-skin-card border border-skin-border text-emerald-500 hover:bg-emerald-500/10 transition-colors shadow-sm" title="Assign Evaluators">
                                                        <UserCheck className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => navigate(`/subjects?subjectId=${s.id}`)} className="p-2.5 rounded-2xl bg-skin-card border border-skin-border text-skin-accent hover:bg-skin-accent/10 transition-colors shadow-sm" title="Manage Files">
                                                        <FolderOpen className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => setDeleteConfirm(s)} className="p-2.5 rounded-2xl bg-skin-card border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors shadow-sm">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {[
                                                    { label: '1st Evaluator', name: s.first_evaluator_name, assigned: !!s.first_evaluator_id },
                                                    { label: '2nd Evaluator', name: s.second_evaluator_name, assigned: !!s.second_evaluator_id }
                                                ].map((ev, i) => (
                                                    <div key={i} className={`p-4 rounded-2xl border flex items-center gap-3 transition-colors ${ev.assigned ? 'bg-skin-card border-skin-border' : 'bg-red-500/5 border-red-100'}`}>
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${ev.assigned ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-500'}`}>
                                                            {ev.assigned ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-[9px] font-bold text-skin-muted uppercase tracking-tight leading-none mb-1">{ev.label}</p>
                                                            <p className={`text-xs font-bold truncate ${ev.assigned ? 'text-skin-text' : 'text-red-500'}`}>{ev.name || 'Unassigned'}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardWrapper>
                    </div>
                </div>
            </div>

            {/* ── Modals ──────────────────────────────────── */}

            {/* Create Modal */}
            {showCreate && (
                <div className="fixed inset-0 bg-skin-page/80 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
                    <CardWrapper className="w-full max-w-md shadow-2xl border-skin-accent/30 p-8 scale-in-center">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-bold text-skin-text tracking-tight">Create Subject</h3>
                            <button onClick={() => setShowCreate(false)} className="p-2 rounded-full hover:bg-red-500/10 text-skin-muted hover:text-red-500 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubject} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-skin-muted uppercase tracking-widest mb-2 ml-1">Subject Name</label>
                                    <input
                                        type="text"
                                        value={newSubject.name}
                                        onChange={e => setNewSubject({ ...newSubject, name: e.target.value })}
                                        className="w-full bg-skin-page border border-skin-border rounded-2xl px-5 py-3.5 text-sm font-bold text-skin-text focus:outline-none focus:border-skin-accent transition-colors"
                                        placeholder="e.g. Advanced AI evaluation"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-skin-muted uppercase tracking-widest mb-2 ml-1">Class/Batch</label>
                                        <input
                                            type="text"
                                            value={newSubject.className}
                                            onChange={e => setNewSubject({ ...newSubject, className: e.target.value })}
                                            className="w-full bg-skin-page border border-skin-border rounded-2xl px-5 py-3.5 text-sm font-bold text-skin-text focus:outline-none focus:border-skin-accent"
                                            placeholder="Batch A"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-skin-muted uppercase tracking-widest mb-2 ml-1">Academic Year</label>
                                        <input
                                            type="text"
                                            value={newSubject.academicYear}
                                            onChange={e => setNewSubject({ ...newSubject, academicYear: e.target.value })}
                                            className="w-full bg-skin-page border border-skin-border rounded-2xl px-5 py-3.5 text-sm font-bold text-skin-text focus:outline-none focus:border-skin-accent"
                                            placeholder="2025-26"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={creating}
                                className="w-full bg-skin-accent text-skin-page font-bold text-sm uppercase tracking-widest py-4 rounded-3xl shadow-lg shadow-skin-accent/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                            >
                                {creating ? <div className="spinner-white scale-75" /> : <><Save className="w-5 h-5" /> Create Subject</>}
                            </button>
                        </form>
                    </CardWrapper>
                </div>
            )}

            {/* Assign Modal */}
            {assignModal && (
                <div className="fixed inset-0 bg-skin-page/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                    <CardWrapper className="w-full max-w-md shadow-2xl p-8">
                        <div className="mb-6">
                            <h3 className="text-2xl font-bold text-skin-text tracking-tight uppercase">Assign Evaluators</h3>
                            <p className="text-sm font-bold text-skin-accent uppercase tracking-tight">{assignModal.name}</p>
                        </div>

                        <form onSubmit={handleAssignEvaluators} className="space-y-6">
                            {assignError && <div className="p-4 bg-red-500/10 border border-red-200 rounded-2xl text-[10px] font-bold text-red-500 uppercase tracking-widest">{assignError}</div>}

                            <div className="space-y-5">
                                {[
                                    { key: 'firstEvaluatorId', label: '1st Evaluator (Teacher)' },
                                    { key: 'secondEvaluatorId', label: '2nd Evaluator (External)' }
                                ].map((field) => (
                                    <div key={field.key}>
                                        <label className="block text-[10px] font-black text-skin-muted uppercase tracking-widest mb-2 ml-1">{field.label}</label>
                                        <select
                                            value={assignForm[field.key]}
                                            onChange={e => setAssignForm({ ...assignForm, [field.key]: e.target.value })}
                                            className="w-full bg-skin-page border border-skin-border rounded-2xl px-5 py-3.5 text-sm font-bold text-skin-text focus:outline-none focus:border-skin-accent appearance-none cursor-pointer"
                                        >
                                            <option value="">— Choose Faculty —</option>
                                            {faculty.map(f => (
                                                <option key={f.id} value={f.id}>{f.name} ({f.department || 'No Dept'})</option>
                                            ))}
                                        </select>
                                    </div>
                                ))}
                            </div>

                            <div className="flex gap-4">
                                <button type="button" onClick={() => setAssignModal(null)} className="flex-1 py-4 font-bold text-xs uppercase tracking-widest text-skin-muted hover:text-skin-text transition-colors">Cancel</button>
                                <button type="submit" disabled={assigning} className="flex-[2] bg-skin-accent text-skin-page font-bold text-xs uppercase tracking-widest py-4 rounded-2xl shadow-lg shadow-skin-accent/20">
                                    {assigning ? 'Saving...' : 'Confirm Assignments'}
                                </button>
                            </div>
                        </form>
                    </CardWrapper>
                </div>
            )}

            {/* Delete Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-red-500/10 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
                    <CardWrapper className="w-full max-w-sm shadow-2xl border-red-500/20 p-8 text-center">
                        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
                            <Trash2 className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-bold text-skin-text uppercase tracking-tight mb-2">Confirm Delete</h3>
                        <p className="text-sm text-skin-muted font-medium leading-relaxed mb-8">
                            Are you sure you want to remove <span className="text-skin-text font-bold">{deleteConfirm.name}</span>? This action is permanent.
                        </p>
                        <div className="flex gap-4">
                            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 text-sm font-bold text-skin-muted uppercase tracking-widest">Keep it</button>
                            <button onClick={handleDeleteSubject} disabled={deleting} className="flex-1 bg-red-500 text-white py-3 rounded-2xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-red-500/20">
                                {deleting ? '...' : 'Delete'}
                            </button>
                        </div>
                    </CardWrapper>
                </div>
            )}
        </PageTemplate>
    );
}
