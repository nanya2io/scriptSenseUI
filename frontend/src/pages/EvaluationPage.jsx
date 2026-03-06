import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Save, Eye, FileText, Sparkles, Users, ChevronDown, CheckCircle, Clock } from 'lucide-react';
import PageTemplate from '../components/PageTemplate';
import CardWrapper from '../components/CardWrapper';
import PDFViewer from '../components/PDFViewer';
import TranscriptionPanel from '../components/TranscriptionPanel';
import GradingPanel from '../components/GradingPanel';
import DocumentModal from '../components/DocumentModal';
import ZoomModal from '../components/ZoomModal';
import { getFiles, getPdfInfo, zoomRegion, getSubjectStudents } from '../services/api';

const EvaluationPage = () => {
    const { answersheetId } = useParams();
    const navigate = useNavigate();

    const [answerSheet, setAnswerSheet] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [transcription, setTranscription] = useState(null);
    const [showQuestionPaper, setShowQuestionPaper] = useState(false);
    const [showRubric, setShowRubric] = useState(false);
    const [questionPapers, setQuestionPapers] = useState([]);
    const [rubrics, setRubrics] = useState([]);
    const [activeTab, setActiveTab] = useState('pdf'); // 'pdf', 'transcription', 'grading'
    const [zoomImageUrl, setZoomImageUrl] = useState(null);
    const [subjectStudents, setSubjectStudents] = useState([]);
    const [showStudentList, setShowStudentList] = useState(false);
    const [gradingProgress, setGradingProgress] = useState({ total: 0, graded: 0 });

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            const unmarked = gradingProgress.total - gradingProgress.graded;
            if (unmarked > 0) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [gradingProgress]);

    const handleExit = useCallback(() => {
        const unmarked = gradingProgress.total - gradingProgress.graded;
        if (unmarked > 0) {
            const confirmed = window.confirm(
                `⚠️ You have ${unmarked} out of ${gradingProgress.total} question${unmarked !== 1 ? 's' : ''} still unmarked.\n\nAre you sure you want to exit?`
            );
            if (!confirmed) return;
        }
        const from = sessionStorage.getItem('evaluateFrom') || '/teacher';
        sessionStorage.removeItem('evaluateFrom');
        navigate(from);
    }, [gradingProgress, navigate]);

    useEffect(() => {
        loadAnswerSheet();
        loadQuestionPapersAndRubrics();
    }, [answersheetId]);

    const loadAnswerSheet = async () => {
        try {
            const filesData = await getFiles('answer');
            const sheet = filesData.files.find(f => f.id === parseInt(answersheetId));
            setAnswerSheet(sheet);

            if (sheet?.subject_id) {
                const studentsData = await getSubjectStudents(sheet.subject_id);
                setSubjectStudents(studentsData.students || []);
            }

            const pdfInfo = await getPdfInfo(answersheetId);
            setTotalPages(pdfInfo.page_count);
        } catch (error) {
            console.error('Failed to load answer sheet:', error);
        }
    };

    const loadQuestionPapersAndRubrics = async () => {
        try {
            const qpData = await getFiles('question');
            const rubricData = await getFiles('rubric');
            setQuestionPapers(qpData.files || []);
            setRubrics(rubricData.files || []);
        } catch (error) {
            console.error('Failed to load documents:', error);
        }
    };

    const handleRegionSelect = async (region) => {
        setSelectedRegion(region);
        try {
            const result = await zoomRegion(answersheetId, currentPage, region);
            if (result.success) {
                setZoomImageUrl(result.image);
            }
        } catch (error) {
            console.error('Zoom failed:', error);
        }
    };

    const handlePageChange = (direction) => {
        if (direction === 'next' && currentPage < totalPages - 1) {
            setCurrentPage(currentPage + 1);
            setSelectedRegion(null);
            setTranscription(null);
        } else if (direction === 'prev' && currentPage > 0) {
            setCurrentPage(currentPage - 1);
            setSelectedRegion(null);
            setTranscription(null);
        }
    };

    return (
        <PageTemplate>
            <div className="max-w-[1600px] mx-auto h-[calc(100vh-140px)] flex flex-col gap-6 overflow-hidden">
                {/* ── Workspace Header ────────────────── */}
                <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shrink-0 px-1">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={handleExit}
                            className="p-4 bg-skin-card border border-skin-border text-skin-muted hover:text-skin-accent hover:border-skin-accent rounded-2xl shadow-sm transition-all active:scale-95 group"
                        >
                            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => setShowStudentList(!showStudentList)}
                                className="flex flex-col group text-left outline-none"
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <h1 className="text-3xl font-bold text-skin-text tracking-tighter group-hover:text-skin-accent transition-colors uppercase">
                                        {answerSheet?.student_name || 'Loading Answer Sheet...'}
                                    </h1>
                                    <ChevronDown className={`w-6 h-6 text-skin-muted transition-transform duration-300 ${showStudentList ? 'rotate-180 text-skin-accent' : ''}`} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <p className="text-[10px] font-bold text-skin-muted/60 uppercase tracking-[0.3em]">
                                        Roll: {answerSheet?.roll_number || 'N/A'} • Evaluation Mode
                                    </p>
                                    <span className="text-[9px] font-bold px-3 py-1 bg-skin-accent/10 text-skin-accent rounded-full border border-skin-accent/20 uppercase tracking-widest leading-none">
                                        Page {currentPage + 1} / {totalPages}
                                    </span>
                                </div>
                            </button>

                            {/* Tactile Student Switcher */}
                            {showStudentList && (
                                <>
                                    <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setShowStudentList(false)} />
                                    <div className="absolute top-full left-0 mt-4 w-72 bg-skin-card border border-skin-border shadow-2xl rounded-[2rem] overflow-hidden z-50 animate-in fade-in slide-in-from-top-4 duration-300 backdrop-blur-xl">
                                        <div className="p-4 bg-skin-accent/5 border-b border-skin-border">
                                            <p className="text-[9px] font-bold text-skin-accent uppercase tracking-widest px-2">Student List</p>
                                        </div>
                                        <div className="max-h-80 overflow-y-auto custom-scrollbar p-2">
                                            {subjectStudents.map(student => (
                                                <button
                                                    key={student.id}
                                                    onClick={() => {
                                                        setShowStudentList(false);
                                                        if (student.id !== parseInt(answersheetId)) {
                                                            navigate(`/evaluate/${student.id}`);
                                                        }
                                                    }}
                                                    className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl transition-all group ${student.id === parseInt(answersheetId) ? 'bg-skin-accent text-skin-page' : 'hover:bg-skin-accent/5'}`}
                                                >
                                                    <div className="min-w-0">
                                                        <p className={`text-sm font-bold truncate leading-tight ${student.id === parseInt(answersheetId) ? 'text-skin-page' : 'text-skin-text'}`}>
                                                            {student.name}
                                                        </p>
                                                        <p className={`text-[9px] font-bold uppercase tracking-widest mt-1 ${student.id === parseInt(answersheetId) ? 'opacity-70' : 'text-skin-muted'}`}>
                                                            Roll: {student.roll_number || 'N/A'}
                                                        </p>
                                                    </div>
                                                    {student.status === 'evaluated' ? (
                                                        <CheckCircle className={`w-4 h-4 ${student.id === parseInt(answersheetId) ? 'text-skin-page' : 'text-emerald-500'}`} />
                                                    ) : (
                                                        <Clock className={`w-4 h-4 opacity-30 ${student.id === parseInt(answersheetId) ? 'text-skin-page' : 'text-skin-muted'}`} />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2 p-2 bg-white border border-skin-border rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
                        <button
                            onClick={() => handlePageChange('prev')}
                            disabled={currentPage === 0}
                            className="p-3 text-skin-muted hover:text-skin-accent hover:bg-skin-accent/5 disabled:opacity-20 rounded-2xl transition-all active:scale-95"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <div className="w-px h-6 bg-skin-border my-auto opacity-50" />
                        <button
                            onClick={() => handlePageChange('next')}
                            disabled={currentPage >= totalPages - 1}
                            className="p-3 text-skin-muted hover:text-skin-accent hover:bg-skin-accent/5 disabled:opacity-20 rounded-2xl transition-all active:scale-95"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </div>
                </header>

                {/* ── Mobile View Tabs ────────────────── */}
                <div className="flex lg:hidden bg-skin-card p-1.5 rounded-2xl border border-skin-border shrink-0">
                    {[
                        { id: 'pdf', label: 'Script', icon: Eye },
                        { id: 'transcription', label: 'Transcription', icon: Sparkles },
                        { id: 'grading', label: 'Grading', icon: FileText }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === tab.id
                                ? 'bg-skin-accent text-skin-page shadow-lg shadow-skin-accent/20'
                                : 'text-skin-muted hover:text-skin-text hover:bg-skin-accent/5'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* ── Main Workspace Panels ─────────────── */}
                <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0 overflow-hidden 2xl:gap-8">
                    {/* Panel 1: Archive Viewer (PDF) */}
                    <div className={`${activeTab === 'pdf' ? 'block' : 'hidden lg:block'} lg:w-[420px] 2xl:w-[500px] flex-none h-full overflow-hidden animate-in fade-in slide-in-from-left-4 duration-500`}>
                        <PDFViewer
                            answersheetId={answersheetId}
                            currentPage={currentPage}
                            onPageSelect={setCurrentPage}
                            onRegionSelect={handleRegionSelect}
                        />
                    </div>

                    {/* Panel 2: Intelligent Feed (AI) */}
                    <div className={`${activeTab === 'transcription' ? 'block' : 'hidden lg:block'} flex-1 min-w-0 h-full overflow-hidden animate-in fade-in duration-700`}>
                        <TranscriptionPanel
                            answersheetId={answersheetId}
                            page={currentPage}
                            region={selectedRegion}
                            onTranscriptionComplete={setTranscription}
                        />
                    </div>

                    {/* Panel 3: Ledger Interface (Grading) */}
                    <div className={`${activeTab === 'grading' ? 'block' : 'hidden lg:block'} lg:w-[380px] 2xl:w-[420px] flex-none h-full overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500`}>
                        <GradingPanel
                            answersheetId={answersheetId}
                            answerSheet={answerSheet}
                            questionPapers={questionPapers}
                            rubrics={rubrics}
                            onViewQuestionPaper={() => setShowQuestionPaper(true)}
                            onViewRubric={() => setShowRubric(true)}
                            onGradingProgress={setGradingProgress}
                        />
                    </div>
                </div>

                {/* ── Asset Overlays ─────────────────── */}
                {showQuestionPaper && questionPapers.length > 0 && (
                    <DocumentModal
                        file={questionPapers[0]}
                        onClose={() => setShowQuestionPaper(false)}
                        title="Question Paper"
                    />
                )}

                {showRubric && rubrics.length > 0 && (
                    <DocumentModal
                        file={rubrics[0]}
                        onClose={() => setShowRubric(false)}
                        title="Rubric"
                    />
                )}

                {zoomImageUrl && (
                    <ZoomModal
                        imageUrl={zoomImageUrl}
                        onClose={() => setZoomImageUrl(null)}
                    />
                )}
            </div>
        </PageTemplate>
    );
};

export default EvaluationPage;
