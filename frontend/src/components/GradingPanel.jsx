import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Save, CheckCircle, AlertCircle, ChevronLeft, ChevronRight, Bookmark, Award, Info, Hash, MoreVertical, Sparkles, Target, Zap } from 'lucide-react';
import CardWrapper from './CardWrapper';
import { getMarks, saveMarks, getMatchedContent } from '../services/api';

const GradingPanel = ({ answersheetId, answerSheet, questionPapers, rubrics, onGradeUpdate, onGradingProgress }) => {
    const [evaluationData, setEvaluationData] = useState([]);
    const [matchedContent, setMatchedContent] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [lastSaved, setLastSaved] = useState(null);

    // Rubric is passed as prop 'rubrics' (an array of files) 
    // We need the ACTUAL question nodes. 
    // For now, let's assume 'rubrics' contains at least one rubric file with content.
    // However, EvaluationPage passes questionPapers and rubrics as lists of files.
    // The actual question rubric data often comes from another call or is embedded.

    const rubric = useMemo(() => {
        // Fallback: if we have questionPapers, use their metadata
        if (questionPapers && questionPapers[0]) {
            const count = questionPapers[0].total_questions || 0;
            return Array.from({ length: count }, (_, i) => ({
                question_number: String(i + 1),
                max_marks: 10, // Default fallback
                question_text: `Question ${i + 1} content...`
            }));
        }
        return [];
    }, [questionPapers]);

    const loadData = useCallback(async () => {
        if (!answersheetId) return;
        setLoading(true);
        try {
            const [evalRes, matchRes] = await Promise.all([
                getMarks(answersheetId),
                getMatchedContent(answersheetId)
            ]);

            if (evalRes) {
                // Map API response to expected EvaluationData format
                // In api.js, getMarks returns evaluation records
                setEvaluationData(evalRes.marks || []);
            }

            if (matchRes.success) {
                const matchMap = {};
                matchRes.matches.forEach(m => matchMap[m.question_number] = m);
                setMatchedContent(matchMap);
            }
        } catch (err) {
            console.error('Failed to load grading data:', err);
        } finally {
            setLoading(false);
        }
    }, [answersheetId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (rubric.length > 0) {
            onGradingProgress?.({
                total: rubric.length,
                graded: evaluationData.length
            });
        }
    }, [rubric.length, evaluationData.length, onGradingProgress]);

    const currentQuestion = rubric[currentQuestionIdx];
    const currentEvaluation = evaluationData.find(e => String(e.question_number) === String(currentQuestion?.question_number)) || {
        marks_obtained: 0,
        remarks: ''
    };

    const handleMarkChange = (value) => {
        const marks = parseFloat(value);
        if (isNaN(marks)) return;

        setEvaluationData(prev => {
            const num = currentQuestion.question_number;
            const existingIdx = prev.findIndex(e => String(e.question_number) === String(num));
            const newData = {
                question_number: num,
                marks_obtained: Math.min(marks, currentQuestion.max_marks),
                remarks: currentEvaluation.remarks
            };

            if (existingIdx >= 0) {
                const updated = [...prev];
                updated[existingIdx] = newData;
                return updated;
            }
            return [...prev, newData];
        });
    };

    const handleRemarkChange = (value) => {
        setEvaluationData(prev => {
            const num = currentQuestion.question_number;
            const existingIdx = prev.findIndex(e => String(e.question_number) === String(num));
            const newData = {
                ...currentEvaluation,
                question_number: num,
                remarks: value
            };

            if (existingIdx >= 0) {
                const updated = [...prev];
                updated[existingIdx] = newData;
                return updated;
            }
            return [...prev, newData];
        });
    };

    const handleSave = async () => {
        if (!currentQuestion) return;
        setSaving(true);
        try {
            const qpId = questionPapers[0]?.id;
            const res = await saveMarks(
                answersheetId,
                qpId,
                currentQuestion.question_number,
                currentEvaluation.marks_obtained,
                currentQuestion.max_marks
            );

            if (res) {
                setLastSaved(new Date());
                onGradeUpdate?.();
            }
        } catch (err) {
            console.error('Save failed:', err);
            alert('Failed to save marks');
        } finally {
            setSaving(false);
        }
    };

    const totalMarks = useMemo(() => {
        return evaluationData.reduce((sum, e) => sum + (e.marks_obtained || 0), 0);
    }, [evaluationData]);

    const maxTotal = useMemo(() => {
        return rubric.reduce((sum, r) => sum + (r.max_marks || 0), 0);
    }, [rubric]);

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-20 text-center space-y-4">
                <div className="relative">
                    <div className="absolute inset-0 bg-skin-accent/20 blur-2xl animate-pulse rounded-full" />
                    <Zap className="w-12 h-12 text-skin-accent animate-bounce relative" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-skin-muted">Hydrating Core...</h4>
            </div>
        );
    }

    return (
        <CardWrapper className="h-full flex flex-col p-0 overflow-hidden isolate" noPadding>
            {/* ── Grading Header ────────────────── */}
            <div className="p-6 border-b border-skin-border flex justify-between items-center shrink-0 bg-white">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-skin-accent text-skin-page rounded-2xl shadow-lg shadow-skin-accent/10">
                        <Award className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-skin-text leading-none mb-1.5 italic">Grading Ledger</span>
                        <div className="flex items-center gap-2">
                            <div className="px-3 py-1 bg-emerald-500/5 border border-emerald-500/10 rounded-full">
                                <span className="text-[9px] font-black text-emerald-500 tracking-wider">{totalMarks} / {maxTotal} AGGREGATE</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2.5 px-6 py-3 bg-skin-accent text-skin-page rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50"
                    >
                        {saving ? <Sparkles className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Commit
                    </button>
                </div>
            </div>

            {/* ── Question Selector ─────────────── */}
            <div className="p-5 border-b border-skin-border bg-skin-page/20 flex items-center gap-3 overflow-x-auto custom-scrollbar no-scrollbar py-4 scroll-px-6">
                {rubric.map((r, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentQuestionIdx(i)}
                        className={`flex-shrink-0 min-w-[5.5rem] px-5 py-3.5 rounded-2xl border-2 transition-all flex flex-col items-center gap-1.5 ${i === currentQuestionIdx
                            ? 'bg-skin-accent border-skin-accent text-skin-page shadow-xl shadow-skin-accent/20 scale-105'
                            : 'bg-white border-skin-border/50 text-skin-muted hover:border-skin-accent/30'
                            }`}
                    >
                        <div className="mr-3 text-center">
                            <span className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-50">Question</span>
                            <p className="text-sm font-black italic">{r.question_number}</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* ── Evaluation Workspace ───────────── */}
            <div className="flex-1 overflow-auto p-6 space-y-8 custom-scrollbar">
                {currentQuestion ? (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        {/* Question Detail Card */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 px-2">
                                <div className="w-10 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent italic">Context Template</h4>
                            </div>
                            <div className="bg-white border border-skin-border rounded-[2.5rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] group-hover:scale-110 transition-all duration-700">
                                    <Hash className="w-24 h-24" />
                                </div>
                                <div className="relative">
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="flex flex-col gap-2">
                                            <h4 className="text-3xl font-bold text-skin-text tracking-tight uppercase">Fragment {currentQuestion.question_number}</h4>
                                            <p className="text-[10px] font-bold text-skin-muted/60 uppercase tracking-[0.4em]">{currentQuestion.category || 'Standard Definition'}</p>
                                        </div>
                                        <div className="px-5 py-2.5 bg-skin-accent/5 border border-skin-border rounded-2xl flex items-center gap-3">
                                            <Target className="w-4 h-4 text-skin-accent" />
                                            <span className="text-xs font-bold text-skin-accent tracking-widest">{currentQuestion.max_marks} PTS</span>
                                        </div>
                                    </div>
                                    <p className="text-lg font-medium leading-relaxed text-skin-text/80 tracking-tight uppercase opacity-90">{currentQuestion.question_text}</p>
                                </div>
                            </div>
                        </div>

                        {/* Marking Interface */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="w-8 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent">Marking Control</h4>
                                </div>
                                <div className="bg-white border-2 border-skin-border/50 rounded-[2.5rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] group hover:border-skin-accent/30 transition-all">
                                    <div className="flex items-center gap-8">
                                        <div className="flex-1 space-y-3">
                                            <label className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.4em] ml-2 opacity-60">Award Score</label>
                                            <input
                                                type="number"
                                                step="0.5"
                                                max={currentQuestion.max_marks}
                                                min="0"
                                                value={currentEvaluation.marks_obtained}
                                                onChange={(e) => handleMarkChange(e.target.value)}
                                                className="w-full bg-skin-page/50 border-2 border-skin-border/50 rounded-[2rem] p-8 text-6xl font-bold tracking-tight focus:border-skin-accent focus:bg-white outline-none transition-all text-skin-text text-center"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-8 flex gap-3">
                                        {[0, currentQuestion.max_marks / 2, currentQuestion.max_marks].map((val) => (
                                            <button
                                                key={val}
                                                onClick={() => handleMarkChange(val)}
                                                className="flex-1 py-4 border-2 border-skin-border/50 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-skin-muted hover:border-skin-accent/30 hover:text-skin-accent hover:bg-white transition-all active:scale-95 shadow-sm"
                                            >
                                                {val === 0 ? 'Null' : val === currentQuestion.max_marks ? 'Max' : 'Half'}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="w-8 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent">Logic Remark</h4>
                                </div>
                                <div className="bg-skin-card border-2 border-skin-border rounded-[2.5rem] p-8 shadow-sm group hover:border-skin-accent/30 transition-all h-full">
                                    <textarea
                                        placeholder="Enter evaluation logic..."
                                        value={currentEvaluation.remarks}
                                        onChange={(e) => handleRemarkChange(e.target.value)}
                                        className="w-full h-full min-h-[140px] bg-transparent resize-none border-none outline-none text-base font-medium leading-relaxed tracking-tight placeholder:text-skin-muted/40 text-skin-text"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Rubric Reference */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 px-2">
                                <div className="w-8 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent">Reference Engine</h4>
                            </div>
                            <div className="bg-skin-accent/5 border border-skin-border rounded-[2.5rem] p-8 space-y-6">
                                <div className="flex items-center gap-3">
                                    <Bookmark className="w-5 h-5 text-skin-accent" />
                                    <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-skin-text leading-none">Standard Key</h5>
                                </div>
                                <div className="bg-skin-page border border-skin-border rounded-3xl p-6 shadow-sm">
                                    <p className="text-sm font-medium leading-relaxed text-skin-text opacity-70">"{currentQuestion.ideal_answer || 'No reference key provided in registry.'}"</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center opacity-30 flex flex-col items-center p-20 gap-4 mt-10">
                        <FileText className="w-12 h-12 text-skin-accent" />
                        <h4 className="text-sm font-black uppercase tracking-[0.5em] text-skin-muted">System Idle</h4>
                        <p className="text-[10px] font-bold mt-2 uppercase">Select a question to begin evaluation</p>
                    </div>
                )}
            </div>

            {/* ── Navigation Controls ────────────── */}
            <div className="p-6 border-t border-skin-border bg-skin-accent/5 flex justify-between items-center shrink-0">
                <button
                    onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
                    disabled={currentQuestionIdx === 0}
                    className="group flex items-center gap-3 px-6 py-3 bg-skin-card border-2 border-skin-border rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-skin-text hover:border-skin-accent transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-95"
                >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Previous Fragment
                </button>

                <div className="flex -space-x-2">
                    {rubric.map((_, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full border border-skin-border transition-all ${i === currentQuestionIdx ? 'bg-skin-accent scale-150 z-10 mx-2 shadow-[0_0_10px_rgba(var(--accent-rgb),0.5)]' : 'bg-skin-muted/20'}`} />
                    ))}
                </div>

                <button
                    onClick={() => setCurrentQuestionIdx(prev => Math.min(rubric.length - 1, prev + 1))}
                    disabled={currentQuestionIdx === rubric.length - 1}
                    className="group flex items-center gap-3 px-6 py-3 bg-skin-card border-2 border-skin-border rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-skin-text hover:border-skin-accent transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-95"
                >
                    Next Fragment
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
            </div>
        </CardWrapper>
    );
};

export default GradingPanel;
