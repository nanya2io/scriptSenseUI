import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    FolderOpen, Plus, Trash2, Users, FileText, Folder, FilePlus,
    ChevronRight, ChevronDown, Search, Download, Eye,
    GraduationCap, BookOpen, ChevronLeft, AlertCircle, CheckCircle, Clock,
    LayoutDashboard, Files, BarChart3, Settings
} from 'lucide-react';
import {
    getSubjects, createSubject, deleteSubject,
    exportSubjectMarks, getSubject, deleteFile,
    uploadAnswerSheetsBatch, getResults, exportResultsUrl
} from '../services/api';
import FileUploader from '../components/FileUploader';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';

const SubjectsPage = () => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newSubject, setNewSubject] = useState({
        name: '',
        className: '',
        academicYear: ''
    });
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [stats, setStats] = useState({ total_students: 0, evaluated: 0, pending: 0 });
    const [files, setFiles] = useState({ question_papers: [], rubrics: [], answer_sheets: [] });
    const [activeTab, setActiveTab] = useState('answer_sheets');
    const [batchFiles, setBatchFiles] = useState([]);
    const [uploadingBatch, setUploadingBatch] = useState(false);
    const [uploadResults, setUploadResults] = useState(null);
    const [subjectResults, setSubjectResults] = useState([]);
    const [loadingResults, setLoadingResults] = useState(false);
    const [resultsSearch, setResultsSearch] = useState('');
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const subjectId = searchParams.get('subjectId');
        if (subjectId && subjects.length > 0) {
            const found = subjects.find(s => String(s.id) === String(subjectId));
            if (found) {
                handleSubjectClick(found);
            } else {
                loadSubjectDetails(Number(subjectId));
            }
        }
    }, [subjects, searchParams.get('subjectId')]);

    useEffect(() => {
        loadSubjects();
    }, []);

    useEffect(() => {
        if (selectedSubject && activeTab === 'results') {
            loadSubjectResults(selectedSubject.id);
        }
    }, [activeTab, selectedSubject?.id]);

    const loadSubjects = async () => {
        try {
            setLoading(true);
            const data = await getSubjects();
            setSubjects(data.subjects || []);
            if (selectedSubject) {
                loadSubjectDetails(selectedSubject.id);
            }
        } catch (error) {
            console.error('Failed to load subjects:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadSubjectResults = async (subjectId) => {
        try {
            setLoadingResults(true);
            const data = await getResults(subjectId);
            setSubjectResults(data.results || []);
        } catch (error) {
            console.error('Failed to load results:', error);
        } finally {
            setLoadingResults(false);
        }
    };

    const loadSubjectDetails = async (subjectId) => {
        try {
            const data = await getSubject(subjectId);
            setSelectedSubject(data.subject);
            setFiles({
                question_papers: data.question_papers || [],
                rubrics: data.rubrics || [],
                answer_sheets: data.answer_sheets || []
            });
            setStats(data.stats);
            if (activeTab === 'results') {
                loadSubjectResults(subjectId);
            }
        } catch (error) {
            console.error('Failed to load subject details:', error);
        }
    };

    const handleCreateSubject = async () => {
        if (!newSubject.name.trim()) return;
        try {
            const response = await createSubject(newSubject.name, newSubject.className, newSubject.academicYear);
            setShowCreateModal(false);
            setNewSubject({ name: '', className: '', academicYear: '' });
            await loadSubjects();
            if (response.subject) handleSubjectClick(response.subject);
        } catch (error) {
            alert('Failed to create: ' + (error.response?.data?.error || error.message));
        }
    };

    const handleDeleteSubject = async (subjectId) => {
        if (!confirm('Are you sure?')) return;
        try {
            await deleteSubject(subjectId);
            if (selectedSubject?.id === subjectId) setSelectedSubject(null);
            loadSubjects();
        } catch (error) {
            alert('Failed to delete');
        }
    };

    const handleSubjectClick = (subject) => {
        setSelectedSubject(subject);
        loadSubjectDetails(subject.id);
    };

    const handleDeleteFile = async (fileId, type) => {
        if (!confirm('Delete this file?')) return;
        try {
            await deleteFile(fileId, type);
            if (selectedSubject) loadSubjectDetails(selectedSubject.id);
        } catch (error) {
            alert('Failed to delete file');
        }
    };

    const handleBatchFileSelect = (e) => {
        const selected = Array.from(e.target.files).filter(f => f.type === 'application/pdf');
        setBatchFiles(prev => [...prev, ...selected]);
    };

    const handleBatchUpload = async () => {
        if (batchFiles.length === 0) return;
        try {
            setUploadingBatch(true);
            const qpId = files.question_papers[0]?.id;
            const response = await uploadAnswerSheetsBatch(batchFiles, selectedSubject.id, qpId);
            setUploadResults(response);
            setBatchFiles([]);
            loadSubjectDetails(selectedSubject.id);
        } catch (error) {
            alert('Batch upload failed: ' + error.message);
        } finally {
            setUploadingBatch(false);
        }
    };

    return (
        <PageTemplate>
            <div className="max-w-7xl mx-auto space-y-8 pb-10">
                {/* ── Header Area ───────────────────── */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-1">
                            <FolderOpen className="w-5 h-5 text-skin-accent" />
                            <p className="text-skin-accent/60 font-black text-[10px] uppercase tracking-[0.4em] italic">Subject Management</p>
                        </div>
                        <h1 className="text-4xl font-bold text-skin-text tracking-tighter leading-none uppercase">
                            Subjects <span className="text-skin-accent">Dashboard</span>
                        </h1>
                    </div>

                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center gap-3 bg-skin-accent text-skin-page font-bold text-[10px] uppercase tracking-[0.2em] px-8 py-4 rounded-[1.5rem] shadow-lg shadow-skin-accent/10 hover:scale-105 active:scale-95 transition-all border-b-4 border-black/5"
                    >
                        <Plus className="w-5 h-5" /> Create Subject
                    </button>
                </div>

                {loading && !selectedSubject ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <CardWrapper key={i} className="h-48 animate-pulse bg-skin-card/50" />
                        ))}
                    </div>
                ) : subjects.length === 0 ? (
                    <CardWrapper className="py-20 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-skin-accent/10 rounded-full flex items-center justify-center text-skin-accent mb-6">
                            <FolderOpen className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-black text-skin-text mb-2">No Subjects Found</h3>
                        <p className="text-skin-muted text-xs font-bold uppercase tracking-widest max-w-sm leading-relaxed mb-8">
                            Start your evaluation journey by creating your first subject.
                        </p>
                    </CardWrapper>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* ── Sidebar: Subject List ──────────────── */}
                        <div className={`lg:w-80 space-y-4 ${selectedSubject ? 'hidden lg:block' : 'block'}`}>
                            <h2 className="text-[10px] font-black text-skin-muted uppercase tracking-[0.2em] mb-4 ml-1">
                                Available Subjects
                            </h2>
                            <div className="space-y-4">
                                {subjects.map(subject => (
                                    <button
                                        key={subject.id}
                                        onClick={() => handleSubjectClick(subject)}
                                        className={`w-full text-left p-6 rounded-[2.5rem] border-2 transition-all group relative overflow-hidden ${selectedSubject?.id === subject.id
                                            ? 'bg-skin-accent text-skin-page border-skin-accent shadow-lg shadow-skin-accent/10'
                                            : 'bg-skin-accent-1 border-skin-border/50 hover:border-skin-accent/50 hover:bg-skin-accent/5' // Sky Pastel background
                                            }`}
                                    >
                                        <div className="flex items-center justify-between relative z-10">
                                            <div className="flex items-center gap-5">
                                                <div className={`p-4 rounded-2xl transition-all ${selectedSubject?.id === subject.id ? 'bg-white/20' : 'bg-skin-accent/5 text-skin-accent'}`}>
                                                    <FolderOpen className="w-6 h-6" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className={`font-bold tracking-tighter truncate text-lg uppercase ${selectedSubject?.id === subject.id ? 'text-skin-page' : 'text-skin-text'}`}>
                                                        {subject.name}
                                                    </h3>
                                                    <p className={`text-[9px] font-bold uppercase tracking-[0.3em] mt-1 ${selectedSubject?.id === subject.id ? 'opacity-70' : 'text-skin-muted'}`}>
                                                        Class: {subject.class_name || 'General'}
                                                    </p>
                                                </div>
                                            </div>
                                            <Trash2
                                                onClick={(e) => { e.stopPropagation(); handleDeleteSubject(subject.id); }}
                                                className={`w-5 h-5 transition-all ${selectedSubject?.id === subject.id ? 'text-skin-page/50 hover:text-skin-page' : 'text-skin-muted hover:text-red-500 opacity-0 group-hover:opacity-100'}`}
                                            />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* ── Main Content: Archive Details ──────── */}
                        <div className="flex-1 min-w-0">
                            {selectedSubject ? (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                    {/* Subject Title & Stats */}
                                    <CardWrapper className="p-10 rounded-[3rem]">
                                        <button
                                            onClick={() => setSelectedSubject(null)}
                                            className="lg:hidden flex items-center gap-2 text-[10px] font-black text-skin-muted uppercase tracking-[0.3em] mb-8 hover:text-skin-accent transition-colors italic"
                                        >
                                            <ChevronLeft className="w-4 h-4" /> Back to Subjects
                                        </button>

                                        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8">
                                            <div className="space-y-2">
                                                <div className="flex flex-wrap items-center gap-4 mb-2">
                                                    <h1 className="text-4xl font-black text-skin-text tracking-tighter italic uppercase">
                                                        {selectedSubject.name}
                                                    </h1>
                                                    <span className="text-[10px] font-black px-4 py-1.5 bg-skin-accent/5 text-skin-accent rounded-full border border-skin-accent/10 uppercase tracking-widest">
                                                        {selectedSubject.class_name || 'General'}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] font-black text-skin-muted/60 uppercase tracking-[0.4em] italic leading-loose">
                                                    Academic Year: {selectedSubject.academic_year || 'N/A'} <br /> Evaluator: {selectedSubject.first_evaluator_name || 'Unassigned'}
                                                </p>
                                            </div>

                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => window.open(exportSubjectMarks(selectedSubject.id), '_blank')}
                                                    className="flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] shadow-2xl shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all italic border-b-4 border-emerald-600/20"
                                                >
                                                    <Download className="w-5 h-5" /> Export Marks
                                                </button>
                                            </div>
                                        </div>

                                        {/* Performance Bar */}
                                        {stats && (
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-12">
                                                {[
                                                    { label: 'Scripts', val: stats.total_students, color: 'text-skin-text' },
                                                    { label: 'Verified', val: stats.evaluated, color: 'text-emerald-500' },
                                                    { label: 'Pending', val: stats.pending, color: 'text-amber-500' },
                                                    { label: 'Reliability', val: '98.2%', color: 'text-skin-accent' }
                                                ].map((stat, i) => (
                                                    <div key={i} className="bg-white p-6 rounded-[2rem] border border-skin-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:border-skin-accent/30 transition-all text-center">
                                                        <p className="text-[9px] uppercase font-black text-skin-muted tracking-[0.3em] mb-2 opacity-60 italic">{stat.label}</p>
                                                        <p className={`text-3xl font-black ${stat.color} tracking-tighter italic leading-none`}>{stat.val}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardWrapper>

                                    {/* Asset Explorer */}
                                    <CardWrapper className="overflow-hidden p-0 border-skin-accent/5">
                                        <div className="flex bg-skin-card/50 border-b border-skin-border">
                                            {[
                                                { id: 'answer_sheets', name: 'Answer Sheets', icon: Users, count: files.answer_sheets.length },
                                                { id: 'question_papers', name: 'Question Papers', icon: FileText, count: files.question_papers.length },
                                                { id: 'rubrics', name: 'Rubrics', icon: BookOpen, count: files.rubrics.length },
                                                { id: 'results', name: 'Results', icon: GraduationCap, count: stats.evaluated }
                                            ].map(tab => (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={`flex-1 flex flex-col items-center gap-1.5 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id
                                                        ? 'text-skin-accent'
                                                        : 'text-skin-muted hover:text-skin-text hover:bg-skin-accent/5'
                                                        }`}
                                                >
                                                    <tab.icon className="w-5 h-5 mb-0.5" />
                                                    <span className="hidden sm:inline">{tab.name}</span>
                                                    <span className="text-[8px] opacity-40">({tab.count})</span>
                                                    {activeTab === tab.id && (
                                                        <div className="absolute bottom-0 left-0 w-full h-1 bg-skin-accent animate-in fade-in zoom-in-y" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="p-8">
                                            {activeTab === 'answer_sheets' && (
                                                <div className="space-y-8">
                                                    {/* Batch Intake */}
                                                    <div className="p-10 bg-skin-accent/5 border-2 border-dashed border-skin-accent/20 rounded-[2.5rem] text-center group hover:border-skin-accent/40 transition-all">
                                                        <div className="w-20 h-20 bg-skin-accent text-skin-page rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-skin-accent/20">
                                                            <FilePlus className="w-10 h-10" />
                                                        </div>
                                                        <h4 className="text-xl font-bold text-skin-text mb-2 tracking-tight">Batch Upload Answer Sheets</h4>
                                                        <p className="text-xs font-bold text-skin-muted uppercase tracking-widest max-w-xs mx-auto leading-relaxed mb-8">
                                                            Upload multiple PDFs at once. The system will process them automatically.
                                                        </p>
                                                        <input type="file" multiple accept=".pdf" className="hidden" id="batch-upload" onChange={handleBatchFileSelect} />
                                                        <div className="flex justify-center gap-4">
                                                            <label htmlFor="batch-upload" className="px-8 py-4 bg-skin-page border border-skin-border text-[10px] font-black uppercase tracking-widest rounded-2xl cursor-pointer hover:border-skin-accent transition-all">
                                                                Browse Local
                                                            </label>
                                                            {batchFiles.length > 0 && (
                                                                <button onClick={handleBatchUpload} disabled={uploadingBatch} className="px-8 py-4 bg-skin-accent text-skin-page text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-skin-accent/20 hover:scale-105 transition-all">
                                                                    {uploadingBatch ? 'Uploading...' : `Upload ${batchFiles.length} Files`}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Auth Status Feed */}
                                                    {uploadResults && (
                                                        <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl">
                                                            <div className="flex justify-between items-center mb-4">
                                                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Upload Results</p>
                                                                <Plus onClick={() => setUploadResults(null)} className="w-4 h-4 text-emerald-500 rotate-45 cursor-pointer" />
                                                            </div>
                                                            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                                                {uploadResults.results.map((r, i) => (
                                                                    <div key={i} className="flex items-center justify-between p-3 bg-skin-page/50 rounded-xl text-[9px] font-bold">
                                                                        <div className="flex items-center gap-3">
                                                                            {r.status === 'success' ? <CheckCircle className="w-3 h-3 text-emerald-500" /> : <AlertCircle className="w-3 h-3 text-red-500" />}
                                                                            <span className="text-skin-muted truncate max-w-[150px]">{r.filename}</span>
                                                                        </div>
                                                                        {r.status === 'success' && <span className="text-skin-accent shrink-0">→ Identified: {r.student_name}</span>}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Scripts Registry */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {files.answer_sheets.length === 0 ? (
                                                            <div className="col-span-full py-20 text-center opacity-20">
                                                                <Users className="w-16 h-16 mx-auto mb-4" />
                                                                <p className="text-xs font-black uppercase tracking-[0.3em] font-black">No Papers</p>
                                                            </div>
                                                        ) : (
                                                            files.answer_sheets.map(sheet => (
                                                                <div key={sheet.id} className="p-5 bg-skin-page border border-skin-border rounded-3xl hover:border-skin-accent/30 hover:shadow-xl transition-all group flex items-center justify-between">
                                                                    <div className="flex items-center gap-4 min-w-0">
                                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${sheet.status === 'evaluated' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                                                            {sheet.status === 'evaluated' ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <h5 className="font-black text-skin-text truncate tracking-tight">{sheet.student_name}</h5>
                                                                            <p className="text-[9px] font-black text-skin-muted uppercase tracking-widest mt-1">Roll ID: {sheet.roll_number || 'UNKNOWN'}</p>
                                                                        </div>
                                                                    </div>
                                                                    <button onClick={() => handleDeleteFile(sheet.id, 'answer')} className="p-2 text-skin-muted hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {activeTab === 'question_papers' && (
                                                <div className="space-y-8">
                                                    <FileUploader type="question" subjectId={selectedSubject.id} onUploadSuccess={() => loadSubjectDetails(selectedSubject.id)} />
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {files.question_papers.map(qp => (
                                                            <div key={qp.id} className="p-6 bg-skin-page border border-skin-border rounded-3xl hover:border-skin-accent/30 transition-all group flex items-center justify-between">
                                                                <div className="flex items-center gap-5">
                                                                    <div className="w-14 h-14 bg-skin-accent/5 text-skin-accent rounded-2xl flex items-center justify-center">
                                                                        <FileText className="w-7 h-7" />
                                                                    </div>
                                                                    <div>
                                                                        <h5 className="font-black text-skin-text tracking-tight">{qp.title}</h5>
                                                                        <p className="text-[10px] font-black text-skin-muted uppercase tracking-widest mt-1">{qp.total_questions} Questions</p>
                                                                    </div>
                                                                </div>
                                                                <button onClick={() => handleDeleteFile(qp.id, 'question')} className="p-3 text-skin-muted hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"><Trash2 className="w-5 h-5" /></button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {activeTab === 'rubrics' && (
                                                <div className="space-y-8">
                                                    <FileUploader type="rubric" subjectId={selectedSubject.id} onUploadSuccess={() => loadSubjectDetails(selectedSubject.id)} />
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {files.rubrics.map(rubric => (
                                                            <div key={rubric.id} className="p-6 bg-skin-page border border-skin-border rounded-3xl hover:border-skin-accent/30 transition-all group flex items-center justify-between">
                                                                <div className="flex items-center gap-5">
                                                                    <div className="w-14 h-14 bg-violet-500/5 text-violet-500 rounded-2xl flex items-center justify-center">
                                                                        <BookOpen className="w-7 h-7" />
                                                                    </div>
                                                                    <div>
                                                                        <h5 className="font-black text-skin-text tracking-tight">{rubric.title}</h5>
                                                                        <p className="text-[10px] font-black text-skin-muted uppercase tracking-widest mt-1">Guidelines</p>
                                                                    </div>
                                                                </div>
                                                                <button onClick={() => handleDeleteFile(rubric.id, 'rubric')} className="p-3 text-skin-muted hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"><Trash2 className="w-5 h-5" /></button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {activeTab === 'results' && (
                                                <div className="space-y-6">
                                                    <div className="flex flex-col md:flex-row gap-4">
                                                        <div className="relative flex-1 group">
                                                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                                            <input
                                                                type="text"
                                                                placeholder="Search results..."
                                                                value={resultsSearch}
                                                                onChange={(e) => setResultsSearch(e.target.value)}
                                                                className="w-full pl-14 pr-6 py-4 bg-skin-page border border-skin-border rounded-2xl outline-none focus:border-skin-accent focus:ring-4 focus:ring-skin-accent/5 transition-all text-sm font-bold"
                                                            />
                                                        </div>
                                                        <a href={exportResultsUrl(selectedSubject.id)} download className="flex items-center justify-center gap-3 px-8 py-4 bg-skin-page border border-skin-border text-skin-text text-[10px] font-black uppercase tracking-widest rounded-2xl hover:border-skin-accent transition-all">
                                                            <Download className="w-5 h-5" /> Export Results
                                                        </a>
                                                    </div>

                                                    <div className="rounded-3xl border border-skin-border overflow-hidden bg-skin-page/30">
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full text-left border-collapse">
                                                                <thead>
                                                                    <tr className="bg-skin-card/50 border-b border-skin-border text-skin-muted text-[10px] font-black uppercase tracking-widest">
                                                                        <th className="p-6">Student Info</th>
                                                                        <th className="p-6">Total Marks</th>
                                                                        <th className="p-6">Status</th>
                                                                        <th className="p-6 text-center">Action</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-skin-border">
                                                                    {loadingResults ? (
                                                                        <tr><td colSpan="4" className="p-10 text-center text-skin-muted text-[10px] font-black uppercase tracking-widest animate-pulse">Synchronizing Data...</td></tr>
                                                                    ) : (
                                                                        subjectResults
                                                                            .filter(r => r.student_name.toLowerCase().includes(resultsSearch.toLowerCase()) || r.question_paper.toLowerCase().includes(resultsSearch.toLowerCase()))
                                                                            .map(result => (
                                                                                <tr key={result.id} className="hover:bg-skin-accent/5 transition-colors group">
                                                                                    <td className="p-6">
                                                                                        <p className="font-black text-skin-text tracking-tight">{result.student_name}</p>
                                                                                        <p className="text-[9px] font-black text-skin-muted uppercase tracking-widest mt-1">{result.question_paper}</p>
                                                                                    </td>
                                                                                    <td className="p-6 text-sm font-black text-skin-accent">
                                                                                        {result.total_awarded} <span className="text-skin-muted font-bold">/ {result.total_max}</span>
                                                                                    </td>
                                                                                    <td className="p-6">
                                                                                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border border-current ${result.percentage >= 75 ? 'text-emerald-500 bg-emerald-500/10' : result.percentage >= 40 ? 'text-amber-500 bg-amber-500/10' : 'text-red-500 bg-red-500/10'}`}>
                                                                                            {result.percentage}% Accuracy
                                                                                        </span>
                                                                                    </td>
                                                                                    <td className="p-6 text-center">
                                                                                        <button onClick={() => navigate(`/evaluate/${result.id}`)} className="p-3 bg-skin-page border border-skin-border rounded-xl text-skin-accent hover:bg-skin-accent hover:text-skin-page transition-all shadow-sm"><Eye className="w-5 h-5" /></button>
                                                                                    </td>
                                                                                </tr>
                                                                            ))
                                                                    )}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </CardWrapper>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-[600px] bg-skin-card/30 rounded-[3rem] border border-skin-border border-dashed relative overflow-hidden">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-skin-accent/5 rounded-full blur-[100px] pointer-events-none" />
                                    <div className="w-24 h-24 bg-skin-accent/10 rounded-[2rem] flex items-center justify-center text-skin-accent mb-8 group-hover:scale-110 transition-transform">
                                        <ChevronRight className="w-10 h-10 opacity-30" />
                                    </div>
                                    <h2 className="text-2xl font-black text-skin-text tracking-tighter mb-3">No Subject Selected</h2>
                                    <p className="text-[10px] font-bold text-skin-muted text-center max-w-xs uppercase tracking-[0.2em] leading-loose px-8">
                                        Select a subject from the sidebar to view details, upload papers, and manage evaluations.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ── Create Modal ───────────────────── */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-skin-page/80 backdrop-blur-xl flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
                        <CardWrapper className="max-w-md w-full p-10 shadow-2xl shadow-skin-accent/20 border-skin-accent/10 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-skin-accent to-transparent" />

                            <h2 className="text-3xl font-black text-skin-text tracking-tighter mb-2">Create Subject</h2>
                            <p className="text-[10px] font-black text-skin-muted uppercase tracking-[0.2em] mb-10">Add a new subject</p>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-skin-muted uppercase tracking-widest mb-2 ml-1">Subject Name</label>
                                    <input
                                        type="text"
                                        value={newSubject.name}
                                        onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                                        className="w-full bg-skin-page border border-skin-border rounded-2xl px-6 py-4 text-sm font-bold text-skin-text focus:border-skin-accent focus:ring-4 focus:ring-skin-accent/5 outline-none transition-all"
                                        placeholder="e.g. Advanced Quantum Mechanics"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-skin-muted uppercase tracking-widest mb-2 ml-1">Class/Batch</label>
                                        <input
                                            type="text"
                                            value={newSubject.className}
                                            onChange={(e) => setNewSubject({ ...newSubject, className: e.target.value })}
                                            className="w-full bg-skin-page border border-skin-border rounded-2xl px-6 py-4 text-sm font-bold text-skin-text focus:border-skin-accent focus:outline-none transition-all"
                                            placeholder="Phy-12A"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-skin-muted uppercase tracking-widest mb-2 ml-1 text-right">Academic Year</label>
                                        <input
                                            type="text"
                                            value={newSubject.academicYear}
                                            onChange={(e) => setNewSubject({ ...newSubject, academicYear: e.target.value })}
                                            className="w-full bg-skin-page border border-skin-border rounded-2xl px-6 py-4 text-sm font-bold text-skin-text focus:border-skin-accent focus:outline-none transition-all"
                                            placeholder="2025/26"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 mt-12">
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 px-8 py-4 bg-skin-page border border-skin-border text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-red-500/5 hover:text-red-500 hover:border-red-500/30 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateSubject}
                                    className="flex-1 px-8 py-4 bg-skin-accent text-skin-page text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-skin-accent/30 hover:scale-105 active:scale-95 transition-all"
                                >
                                    Create
                                </button>
                            </div>
                        </CardWrapper>
                    </div>
                )}
            </div>
        </PageTemplate>
    );
};

export default SubjectsPage;
