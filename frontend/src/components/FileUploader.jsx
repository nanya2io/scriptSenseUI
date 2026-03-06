import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Upload, X, FileText, Globe, Zap, Terminal, ChevronDown, ChevronUp, Trash2, ShieldAlert } from 'lucide-react';
import { uploadQuestionPaper, uploadAnswerSheet, uploadRubric, DIRECT_RENDER_URL } from '../services/api';
import axios from 'axios';

const FileUploader = ({ type, onUploadSuccess, questionPaperId, subjectId }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [studentName, setStudentName] = useState('');
    const [totalQuestions, setTotalQuestions] = useState(1);
    const [uploading, setUploading] = useState(false);
    const [testing, setTesting] = useState(false);
    const [useDirectMode, setUseDirectMode] = useState(false);

    // Debug Console State
    const [debugLogs, setDebugLogs] = useState([]);
    const [showDebug, setShowDebug] = useState(false);
    const logsEndRef = useRef(null);

    const addLog = (message, type = 'info') => {
        const timestamp = new Date().toLocaleTimeString();
        setDebugLogs(prev => [...prev.slice(-49), { timestamp, message, type }]);
    };

    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [debugLogs]);

    // Dedicated Axios instance for Direct Mode (v2.10: NO manual Content-Type!)
    const directAxios = axios.create({
        baseURL: DIRECT_RENDER_URL,
        timeout: 120000,
        adapter: 'xhr'
    });

    directAxios.interceptors.request.use(config => {
        addLog(`📡 Request: ${config.method?.toUpperCase()} ${config.url}`, 'info');
        return config;
    });

    directAxios.interceptors.response.use(
        response => {
            addLog(`✅ Response: ${response.status} from ${response.config.url}`, 'success');
            return response;
        },
        error => {
            const errorJson = error.toJSON ? JSON.stringify(error.toJSON()) : 'No JSON detail';
            addLog(`❌ Detailed Error: ${errorJson}`, 'error');
            return Promise.reject(error);
        }
    );

    const testConnection = async () => {
        setTesting(true);
        const baseUrl = useDirectMode ? DIRECT_RENDER_URL : '/api/';
        const testUrl = `${baseUrl}test-connection`;

        addLog(`🧪 Testing connection to: ${testUrl}`, 'info');
        addLog(`🌍 Browser Context: ${window.location.href}`, 'info');

        try {
            const response = await axios.get(testUrl, {
                timeout: 15000,
                adapter: 'xhr'
            });

            // v2.10 Identity & Response Check
            const identityHeader = response.headers['x-scriptsense-server'];
            const isJson = typeof response.data === 'object' && response.data !== null;

            addLog(`📝 Content-Type: ${response.headers['content-type']}`, 'info');

            if (!isJson) {
                addLog(`⚠️ CRITICAL: Response is NOT JSON! You hit HTML.`, 'error');
                alert(`🛑 CRITICAL CONFIG ERROR!\nTarget: ${testUrl}\n\nProblem: Vercel is serving the Website instead of the API.\n\nMode: ${useDirectMode ? 'Direct Mode' : 'Proxy Mode'}`);
            } else {
                addLog(`✅ Backend Identified: ${response.data.server_identity || 'scriptsense-python'}`, 'success');
                alert(`✅ Backend Verified Successfully!\nYou are connected to the Python server.`);
            }
        } catch (error) {
            const errorJson = error.toJSON ? JSON.stringify(error.toJSON()) : 'No detail';
            addLog(`❌ Connection Failed: ${error.message}`, 'error');
            addLog(`❌ Error Detail: ${errorJson}`, 'error');
            alert(`❌ Connection Failed!\nCheck Debug Logs for specific internal error.`);
        } finally {
            setTesting(false);
        }
    };

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files[0] && (files[0].type === 'application/pdf' || files[0].name.toLowerCase().endsWith('.pdf'))) {
            setFile(files[0]);
            addLog(`📎 File selected: ${files[0].name}`, 'info');
        }
    }, []);

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;
        if (selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf')) {
            setFile(selectedFile);
            addLog(`📎 File selected: ${selectedFile.name}`, 'info');
        } else {
            alert('Please select a valid PDF file.');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        addLog(`🚀 Starting upload (${useDirectMode ? 'Direct' : 'Proxy'} Mode)...`, 'info');

        try {
            let responseData;
            const onProgress = (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                if (percentCompleted % 20 === 0) addLog(`📤 Progress: ${percentCompleted}%`);
            };

            if (useDirectMode && DIRECT_RENDER_URL) {
                const formData = new FormData();
                formData.append('file', file);

                if (type === 'question') {
                    formData.append('title', title);
                    formData.append('total_questions', totalQuestions);
                    if (subjectId) formData.append('subject_id', subjectId);
                } else if (type === 'answer') {
                    formData.append('student_name', studentName);
                    if (questionPaperId) formData.append('question_paper_id', questionPaperId);
                    if (subjectId) formData.append('subject_id', subjectId);
                } else if (type === 'rubric') {
                    formData.append('title', title);
                    if (subjectId) formData.append('subject_id', subjectId);
                }

                // v2.10: DO NOT set headers. Let browser add multipart/form-data with boundary!
                const response = await directAxios.post(
                    type === 'question' ? 'upload/question-paper' :
                        type === 'answer' ? 'upload/answer-sheet' : 'upload/rubric',
                    formData,
                    { onUploadProgress: onProgress }
                );
                responseData = response.data;
            } else {
                // Standard proxy service
                if (type === 'question') {
                    responseData = await uploadQuestionPaper(file, { title, totalQuestions, subjectId }, onProgress);
                } else if (type === 'answer') {
                    responseData = await uploadAnswerSheet(file, { studentName, questionPaperId, subjectId }, onProgress);
                } else if (type === 'rubric') {
                    responseData = await uploadRubric(file, { title, subjectId }, onProgress);
                }
            }

            addLog(`✅ Upload complete!`, 'success');
            setFile(null);
            setTitle('');
            setStudentName('');
            setTotalQuestions(1);
            alert('File uploaded successfully!');
            if (onUploadSuccess) onUploadSuccess(responseData);
        } catch (error) {
            const errorJson = error.toJSON ? JSON.stringify(error.toJSON()) : 'No detail';
            addLog(`❌ Upload Failure: ${error.message}`, 'error');
            addLog(`❌ Full Debug JSON: ${errorJson}`, 'error');
            alert(`Upload failed: ${error.message}\nCheck logs for details.`);
        } finally {
            setUploading(false);
        }
    };

    const removeFile = () => setFile(null);
    const clearLogs = () => setDebugLogs([]);

    return (
        <div className="bg-skin-card p-10 rounded-[3rem] flex flex-col gap-6 shadow-lg border border-skin-border/50">
            <div className="flex justify-between items-center px-2">
                <h3 className="text-2xl font-bold text-skin-text tracking-tighter uppercase">
                    {type === 'question' ? 'Question Paper' : type === 'answer' ? 'Answer Sheet' : 'Evaluation Rubric'}
                </h3>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowDebug(!showDebug)}
                        className={`p-1.5 rounded-lg transition-all ${showDebug ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-gray-500'}`}
                    >
                        <Terminal size={18} />
                    </button>

                    <button
                        onClick={testConnection}
                        disabled={testing}
                        className="flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest bg-skin-accent/5 hover:bg-skin-accent/10 border border-skin-accent/10 text-skin-accent transition-all"
                    >
                        {testing ? 'Verifying...' : 'Test Connection'}
                    </button>

                    {DIRECT_RENDER_URL && (
                        <button
                            onClick={() => setUseDirectMode(!useDirectMode)}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${useDirectMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                                }`}
                        >
                            {useDirectMode ? <Zap size={14} /> : <Globe size={14} />}
                            {useDirectMode ? 'Direct Mode ON' : 'Proxy Mode'}
                        </button>
                    )}
                </div>
            </div>

            {showDebug && (
                <div className="bg-black/80 rounded-lg p-3 font-mono text-[10px] border border-white/10 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-between items-center mb-2 border-b border-white/10 pb-1">
                        <span className="text-indigo-400 font-bold uppercase">Debug Console v2.10</span>
                        <button onClick={clearLogs} className="text-gray-500 hover:text-red-400">
                            <Trash2 size={12} />
                        </button>
                    </div>
                    <div className="max-h-40 overflow-y-auto space-y-1">
                        {debugLogs.length === 0 ? <div className="text-gray-600">No logs...</div> :
                            debugLogs.map((log, i) => (
                                <div key={i} className="flex gap-2">
                                    <span className="text-gray-600">[{log.timestamp}]</span>
                                    <span className={log.type === 'error' ? 'text-red-400' : log.type === 'success' ? 'text-green-400' : 'text-gray-300'} style={{ wordBreak: 'break-all' }}>
                                        {log.message}
                                    </span>
                                </div>
                            ))
                        }
                        <div ref={logsEndRef} />
                    </div>
                </div>
            )}

            <div
                className={`border-4 border-dashed rounded-[2.5rem] p-12 text-center transition-all ${isDragging ? 'border-skin-accent bg-skin-accent/5 scale-[1.02]' : 'border-skin-border/40 hover:border-skin-accent/30'} group`}
                onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            >
                <input type="file" accept=".pdf" onChange={handleFileSelect} className="hidden" id={`file-input-${type}`} />
                {!file ? (
                    <label htmlFor={`file-input-${type}`} className="cursor-pointer block">
                        <div className="w-16 h-16 mx-auto mb-6 bg-skin-accent/5 rounded-2xl flex items-center justify-center text-skin-accent group-hover:scale-110 transition-transform">
                            <Upload className="w-8 h-8" />
                        </div>
                        <p className="text-base font-bold text-skin-text tracking-tight uppercase opacity-60">Drop PDF here or click to browse</p>
                    </label>
                ) : (
                    <div className="flex items-center justify-center gap-6 p-4 bg-skin-accent/5 rounded-3xl border border-skin-accent/10">
                        <FileText className="w-8 h-8 text-skin-accent" />
                        <span className="flex-1 text-left font-bold text-skin-text truncate tracking-tight">{file.name}</span>
                        <button onClick={removeFile} className="p-3 hover:bg-red-500/10 text-red-500 rounded-xl transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>

            {file && (
                <div className="space-y-3">
                    <div className="space-y-4 px-2">
                        {type === 'question' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-skin-muted px-1 opacity-60">Title</span>
                                    <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}
                                        className="w-full px-6 py-4 bg-skin-page border-2 border-skin-border rounded-2xl outline-none focus:border-skin-accent transition-all font-bold text-skin-text placeholder:opacity-30" />
                                </div>
                                <div className="space-y-2">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-skin-muted px-1 opacity-60">Questions</span>
                                    <input type="number" placeholder="Questions" value={totalQuestions} onChange={(e) => setTotalQuestions(parseInt(e.target.value) || 1)}
                                        className="w-full px-6 py-4 bg-skin-page border-2 border-skin-border rounded-2xl outline-none focus:border-skin-accent transition-all font-bold text-skin-text placeholder:opacity-30" />
                                </div>
                            </div>
                        )}
                        {type === 'answer' && (
                            <div className="space-y-2">
                                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-skin-muted px-1 opacity-60">Student Name</span>
                                <input type="text" placeholder="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)}
                                    className="w-full px-6 py-4 bg-skin-page border-2 border-skin-border rounded-2xl outline-none focus:border-skin-accent transition-all font-bold text-skin-text placeholder:opacity-30" />
                            </div>
                        )}
                        {type === 'rubric' && (
                            <div className="space-y-2">
                                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-skin-muted px-1 opacity-60">Title</span>
                                <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}
                                    className="w-full px-6 py-4 bg-skin-page border-2 border-skin-border rounded-2xl outline-none focus:border-skin-accent transition-all font-bold text-skin-text placeholder:opacity-30" />
                            </div>
                        )}

                        <button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="w-full py-5 bg-skin-accent text-skin-page rounded-[2rem] font-bold uppercase tracking-[0.3em] shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all border-b-8 border-skin-accent-dark/20 mt-4"
                        >
                            {uploading ? 'Uploading...' : 'Upload'}
                        </button>
                        {useDirectMode && <p className="text-[9px] text-amber-500 font-bold text-center tracking-widest uppercase opacity-60">ΓÜá∩╕Å Direct Mode: No Vercel limits.</p>}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUploader;
