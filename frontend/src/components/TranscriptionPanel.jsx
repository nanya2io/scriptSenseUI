import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, FileImage, Loader, CheckCircle, FileText, ClipboardList, Zap, Brain, Activity } from 'lucide-react';
import CardWrapper from './CardWrapper';
import { autoScanPage, getMatchedContent, analyzeBlooms } from '../services/api';

const TranscriptionPanel = ({ answersheetId, page, onTranscriptionComplete }) => {
    const [transcription, setTranscription] = useState('');
    const [questions, setQuestions] = useState([]);
    const [diagrams, setDiagrams] = useState([]);
    const [matchedContent, setMatchedContent] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const panelRef = useRef(null);

    // Blooms Taxonomy State
    const [selection, setSelection] = useState(null); // { text, x, y }
    const [bloomsResult, setBloomsResult] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        if (answersheetId && page !== undefined) {
            performAutoScan();
        }
    }, [answersheetId, page]);

    useEffect(() => {
        if (answersheetId) {
            loadMatchedContent();
        }
    }, [answersheetId]);

    // Use selectionchange for device-independent tracking
    useEffect(() => {
        const handleSelectionChange = () => {
            const selectionObj = window.getSelection();
            const text = selectionObj.toString().trim();
            const contentNode = document.getElementById('transcription-content');

            if (text.length > 5 && contentNode && contentNode.contains(selectionObj.anchorNode)) {
                let x = 0, y = 0;
                try {
                    const range = selectionObj.getRangeAt(0);
                    const rect = range.getBoundingClientRect();
                    const panelRect = panelRef.current.getBoundingClientRect();
                    x = rect.left + (rect.width / 2) - panelRect.left;
                    y = rect.top - panelRect.top;
                } catch (e) {
                }

                setSelection({
                    text: text,
                    x: x || 0,
                    y: y || 0
                });
            } else {
                setSelection(null);
            }
        };

        document.addEventListener('selectionchange', handleSelectionChange);
        return () => {
            document.removeEventListener('selectionchange', handleSelectionChange);
        };
    }, []);

    const loadMatchedContent = async () => {
        try {
            const result = await getMatchedContent(answersheetId);
            if (result.success && result.matches) {
                const matchMap = {};
                result.matches.forEach(match => {
                    matchMap[match.question_number] = match;
                });
                setMatchedContent(matchMap);
            }
        } catch (err) {
            console.error('Failed to load matched content:', err);
        }
    };

    const performAutoScan = async () => {
        setLoading(true);
        setError(null);
        setTranscription('');
        setQuestions([]);
        setDiagrams([]);

        try {
            const result = await autoScanPage(answersheetId, page);

            if (result.success) {
                setTranscription(result.transcription);
                setQuestions(result.questions || []);
                setDiagrams(result.diagrams || []);
                onTranscriptionComplete?.(result.transcription);
            } else {
                setError('Failed to scan page automatically');
            }
        } catch (err) {
            setError(err.message || 'An error occurred during automatic scanning');
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyzeBlooms = async () => {
        if (!selection) return;
        setAnalyzing(true);
        try {
            const result = await analyzeBlooms(selection.text);
            if (result.success) {
                setBloomsResult(result.analysis);
                setSelection(null);
                window.getSelection().removeAllRanges();
            }
        } catch (err) {
            console.error(err);
            alert('Failed to analyze text');
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <CardWrapper ref={panelRef} className="h-full flex flex-col p-0 overflow-hidden" noPadding>
            {/* ── Intel Header ──────────────────── */}
            <div className="p-6 border-b border-skin-border flex justify-between items-center shrink-0 bg-white">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-skin-accent text-skin-page rounded-2xl shadow-lg shadow-skin-accent/10 animate-pulse">
                        <Brain className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-skin-text leading-none mb-1.5">AI Intel Engine</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold text-skin-muted uppercase tracking-[0.2em] opacity-60">Live Transcription Window</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center gap-2.5 px-4 py-2 bg-skin-accent/5 border border-skin-accent/10 rounded-full">
                        <div className="w-2 h-2 bg-skin-accent rounded-full animate-ping" />
                        <span className="text-[9px] font-black text-skin-accent uppercase tracking-widest">Scanning...</span>
                    </div>
                ) : transcription && (
                    <div className="flex items-center gap-2.5 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-full">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Verified</span>
                    </div>
                )}
            </div>

            {/* ── Insights Workspace ─────────────── */}
            <div id="transcription-content" className="flex-1 overflow-auto p-6 space-y-8 select-text">
                {loading && (
                    <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-skin-accent/20 blur-3xl rounded-full scale-150 animate-pulse" />
                            <div className="relative p-6 bg-skin-card border-2 border-skin-accent rounded-[2.5rem] shadow-2xl">
                                <Zap className="w-12 h-12 text-skin-accent animate-bounce" />
                            </div>
                        </div>
                        <h4 className="text-xl font-bold text-skin-text tracking-tight mb-2 uppercase">Extracting Wisdom...</h4>
                        <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.3em]">Neuro-Linguistic Processing Active</p>
                    </div>
                )}

                {error && (
                    <div className="p-6 bg-red-500/10 border-2 border-red-500/30 rounded-3xl text-center">
                        <p className="text-red-500 font-black uppercase tracking-widest text-xs mb-4">{error}</p>
                        <button
                            onClick={performAutoScan}
                            className="px-6 py-2.5 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-red-500/20 active:scale-95 transition-all"
                        >
                            Retry Extraction
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <div className="space-y-10">
                        {/* Question Blocks */}
                        {questions.length > 0 ? (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="w-8 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent">Semantic Blocks</h4>
                                </div>

                                {questions.map((q, idx) => (
                                    <div key={idx} className="group relative">
                                        <div className="absolute -inset-2 bg-gradient-to-r from-skin-accent/10 to-transparent rounded-[3rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-700" />
                                        <div className="relative bg-white border border-skin-border rounded-[2.5rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.02)] transition-all hover:border-skin-accent/30 hover:shadow-xl hover:shadow-skin-accent/5">
                                            <div className="px-6 py-4 bg-skin-accent/5 border-b border-skin-border/50 flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2.5 h-2.5 bg-skin-accent rounded-full" />
                                                    <span className="text-[10px] font-bold text-skin-text tracking-[0.2em] uppercase">Block {q.id}</span>
                                                </div>
                                            </div>
                                            <div className="p-8 text-skin-text/90">
                                                <p className="text-lg font-medium leading-relaxed select-text tracking-tight uppercase opacity-80">{q.content}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : transcription && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="w-8 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent">Unified Transcript</h4>
                                </div>
                                <div className="bg-skin-card border border-skin-border rounded-[2.5rem] p-8 shadow-sm">
                                    <p className="text-lg font-medium leading-loose select-text tracking-tight text-skin-text/80">{transcription}</p>
                                </div>
                            </div>
                        )}

                        {/* Diagrams Gallery */}
                        {diagrams.length > 0 && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="w-8 h-px bg-gradient-to-r from-skin-accent to-transparent" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-skin-accent">Visual Artifacts</h4>
                                </div>
                                <div className="grid grid-cols-1 gap-6">
                                    {diagrams.map((diag, idx) => (
                                        <div key={idx} className="bg-skin-card border border-skin-border rounded-[2.5rem] p-6 shadow-sm overflow-hidden group hover:border-skin-accent/30 transition-all">
                                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-widest mb-4 opacity-60">" {diag.description} "</p>
                                            <div className="aspect-video bg-black/5 dark:bg-black/20 rounded-3xl overflow-hidden border border-skin-border flex items-center justify-center relative">
                                                {diag.image ? (
                                                    <img src={diag.image} alt="Artifact" className="w-full h-full object-contain" />
                                                ) : (
                                                    <div className="flex flex-col items-center gap-2">
                                                        <FileImage className="w-8 h-8 text-skin-muted opacity-20" />
                                                        <span className="text-[9px] font-black uppercase tracking-widest text-skin-muted opacity-40">Artifact Offline</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {!loading && !error && !transcription && (
                    <div className="p-20 text-center opacity-30 flex flex-col items-center gap-4">
                        <Sparkles className="w-12 h-12 text-skin-accent" />
                        <h4 className="text-sm font-black uppercase tracking-[0.5em] text-skin-muted">Selection Idle</h4>
                        <p className="text-[10px] font-bold mt-2 uppercase">Highlight a canvas region to transcribe</p>
                    </div>
                )}
            </div>

            {/* ── AI Analysis Overlays ────────────── */}
            {selection && (
                <>
                    {/* Desktop Float Action */}
                    <div
                        style={{
                            position: 'absolute',
                            top: selection.y - 60,
                            left: selection.x,
                            transform: 'translateX(-50%)',
                            zIndex: 100
                        }}
                        className="hidden md:flex animate-in fade-in zoom-in duration-300"
                    >
                        <button
                            onClick={handleAnalyzeBlooms}
                            disabled={analyzing}
                            className="bg-skin-accent text-skin-page px-6 py-2.5 rounded-full shadow-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:scale-105 active:scale-95 transition-all border-2 border-white/20 whitespace-nowrap"
                        >
                            <Sparkles className="w-4 h-4" />
                            {analyzing ? "Synthesizing..." : "Analyze Bloom's"}
                        </button>
                    </div>

                    {/* Mobile Command Bar */}
                    <div className="md:hidden fixed bottom-8 left-6 right-6 z-[200] animate-in slide-in-from-bottom-8 duration-500">
                        <div className="bg-skin-card/90 backdrop-blur-2xl p-4 rounded-[2.5rem] border-2 border-skin-accent/30 shadow-[0_40px_80px_rgba(0,0,0,0.4)] flex items-center justify-between gap-4">
                            <div className="flex-1 min-w-0 pl-2">
                                <p className="text-[8px] uppercase tracking-[0.3em] text-skin-accent font-black mb-1">Live Selection</p>
                                <p className="text-[11px] font-bold text-skin-text truncate italic">"{selection.text}"</p>
                            </div>
                            <button
                                onClick={handleAnalyzeBlooms}
                                disabled={analyzing}
                                className="bg-skin-accent text-skin-page px-6 py-4 rounded-3xl shadow-xl flex items-center gap-2 text-xs font-black uppercase tracking-widest active:scale-95"
                            >
                                {analyzing ? <Loader className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                Intel
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Bloom's Wisdom Modal */}
            {bloomsResult && (
                <div className="absolute inset-0 z-[150] bg-skin-page/60 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
                    <CardWrapper className="max-w-md w-full overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.2)] dark:shadow-none border-skin-accent/20" noPadding>
                        <div className="p-6 border-b border-skin-border flex justify-between items-center bg-skin-accent/5">
                            <h3 className="font-black text-xs flex items-center gap-2 uppercase tracking-widest text-skin-text italic">
                                <Brain className="w-5 h-5 text-skin-accent" />
                                Hierarchy Metrics
                            </h3>
                            <button onClick={() => setBloomsResult(null)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-skin-accent/10 transition-colors">✕</button>
                        </div>
                        <div className="p-8 space-y-6">
                            {Object.entries(bloomsResult).map(([level, score]) => (
                                <div key={level}>
                                    <div className="flex justify-between text-[9px] mb-2 uppercase tracking-[0.2em] font-black text-skin-muted">
                                        <span>{level}</span>
                                        <span className={score > 50 ? 'text-skin-accent' : ''}>{score}%</span>
                                    </div>
                                    <div className="h-2 bg-skin-accent/10 rounded-full overflow-hidden border border-skin-border">
                                        <div
                                            className="h-full bg-skin-accent shadow-[0_0_10px_rgba(var(--accent-rgb),0.5)] transition-all duration-1000 ease-out"
                                            style={{ width: `${score}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="px-6 py-4 bg-skin-accent/5 border-t border-skin-border">
                            <button onClick={() => setBloomsResult(null)} className="w-full py-3 text-[10px] font-bold uppercase tracking-[0.3em] text-skin-muted hover:text-skin-accent transition-colors">Deactivate Analysis</button>
                        </div>
                    </CardWrapper>
                </div>
            )}
        </CardWrapper>
    );
};

export default TranscriptionPanel;
