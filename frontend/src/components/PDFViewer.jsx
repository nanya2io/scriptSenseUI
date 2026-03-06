import React, { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ZoomIn, ZoomOut, Maximize, Minimize, ChevronLeft, ChevronRight, FileText, Search } from 'lucide-react';
import CardWrapper from './CardWrapper';
import { getFileUrl } from '../services/api';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure PDF.js worker to use CDN
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFViewer = ({ answersheetId, currentPage, onPageSelect, onRegionSelect }) => {
    const [numPages, setNumPages] = useState(0);
    const [scale, setScale] = useState(1.0);
    const [fitToPage, setFitToPage] = useState(true);
    const [selection, setSelection] = useState({ start: null, end: null, active: false });
    const containerRef = useRef(null);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

    const pdfUrl = getFileUrl(answersheetId, 'answer');

    // Handle container resize
    useEffect(() => {
        const observer = new ResizeObserver(entries => {
            const { width, height } = entries[0].contentRect;
            setContainerSize({ width, height });
        });

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        return () => observer.disconnect();
    }, []);

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    const onPageLoadSuccess = ({ width, height, originalWidth, originalHeight }) => {
        if (fitToPage && containerSize.height > 0) {
            const availableHeight = containerSize.height - 40;
            const availableWidth = containerSize.width - 40;

            const scaleHeight = availableHeight / originalHeight;
            const scaleWidth = availableWidth / originalWidth;

            const newScale = Math.min(scaleHeight, scaleWidth);
            setScale(newScale);
        }
    };

    const toggleFit = () => {
        setFitToPage(!fitToPage);
        if (fitToPage) {
            setScale(1.0);
        }
    };

    const handleZoom = (direction) => {
        setFitToPage(false);
        setScale(prev => {
            const newScale = direction === 'in' ? prev + 0.15 : prev - 0.15;
            return Math.max(0.2, Math.min(5.0, newScale));
        });
    };

    const handleMouseDown = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setSelection({
            start: { x: e.clientX - rect.left, y: e.clientY - rect.top },
            end: null,
            active: true
        });
    };

    const handleMouseMove = (e) => {
        if (!selection.active) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setSelection(prev => ({
            ...prev,
            end: { x: e.clientX - rect.left, y: e.clientY - rect.top }
        }));
    };

    const handleTouchStart = (e) => {
        const touch = e.touches[0];
        const rect = e.currentTarget.getBoundingClientRect();
        setSelection({
            start: { x: touch.clientX - rect.left, y: touch.clientY - rect.top },
            end: null,
            active: true
        });
    };

    const handleTouchMove = (e) => {
        if (!selection.active) return;
        const touch = e.touches[0];
        const rect = e.currentTarget.getBoundingClientRect();
        setSelection(prev => ({
            ...prev,
            end: { x: touch.clientX - rect.left, y: touch.clientY - rect.top }
        }));
    };

    const handleTouchEnd = (e) => {
        handleMouseUp(e);
    };

    const handleMouseUp = (e) => {
        if (selection.start && selection.end) {
            const container = e.currentTarget;
            const canvas = container.querySelector('canvas');

            if (canvas) {
                const canvasRect = canvas.getBoundingClientRect();
                const containerRect = container.getBoundingClientRect();

                const offsetX = containerRect.left - canvasRect.left;
                const offsetY = containerRect.top - canvasRect.top;

                const startX = selection.start.x + offsetX;
                const startY = selection.start.y + offsetY;
                const endX = selection.end.x + (selection.end.x ? offsetX : 0);
                const endY = selection.end.y + (selection.end.y ? offsetY : 0);

                const x = Math.min(startX, endX);
                const y = Math.min(startY, endY);
                const width = Math.abs(endX - startX);
                const height = Math.abs(endY - startY);

                if (width > 10 && height > 10) {
                    onRegionSelect({
                        x: x / canvasRect.width,
                        y: y / canvasRect.height,
                        width: width / canvasRect.width,
                        height: height / canvasRect.height
                    });
                }
            }
        }
        setSelection({ start: null, end: null, active: false });
    };

    const getSelectionStyle = () => {
        if (!selection.start || !selection.end) return {};

        const x = Math.min(selection.start.x, selection.end.x);
        const y = Math.min(selection.start.y, selection.end.y);
        const width = Math.abs(selection.end.x - selection.start.x);
        const height = Math.abs(selection.end.y - selection.start.y);

        return {
            position: 'absolute',
            left: `${x}px`,
            top: `${y}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: '3px solid var(--accent)',
            backgroundColor: 'rgba(var(--accent-rgb), 0.1)',
            boxShadow: '0 0 20px rgba(var(--accent-rgb), 0.3)',
            borderRadius: '12px',
            pointerEvents: 'none',
            zIndex: 50
        };
    };

    return (
        <CardWrapper className="h-full flex flex-col p-0 overflow-hidden isolate" noPadding>
            {/* ── Toolbar ────────────────────────── */}
            <div className="p-4 border-b border-skin-border flex items-center justify-between shrink-0 bg-skin-accent/5">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-skin-accent text-skin-page rounded-lg">
                        <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-skin-text">Document Viewer</span>
                </div>

                <div className="flex items-center gap-1.5 p-1 bg-skin-page border border-skin-border rounded-xl">
                    <button
                        onClick={toggleFit}
                        className={`p-1.5 rounded-lg transition-all ${fitToPage ? 'bg-skin-accent text-skin-page' : 'text-skin-muted hover:text-skin-accent'}`}
                        title={fitToPage ? "Manual Mode" : "Auto Fit"}
                    >
                        {fitToPage ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                    </button>
                    <div className="w-px h-4 bg-skin-border mx-1" />
                    <button
                        onClick={() => handleZoom('out')}
                        className="p-1.5 text-skin-muted hover:text-skin-accent rounded-lg"
                        title="Zoom Out"
                    >
                        <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] font-bold text-skin-text w-10 text-center tracking-tighter">
                        {Math.round(scale * 100)}%
                    </span>
                    <button
                        onClick={() => handleZoom('in')}
                        className="p-1.5 text-skin-muted hover:text-skin-accent rounded-lg"
                        title="Zoom In"
                    >
                        <ZoomIn className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* ── PDF Workspace ──────────────────── */}
            <div className="flex-1 w-full relative group overflow-hidden bg-black/5 dark:bg-black/40" ref={containerRef}>
                {/* Float Nav */}
                <div className="absolute inset-y-0 left-0 w-20 z-30 flex items-center justify-start pl-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button
                        onClick={() => currentPage > 0 && onPageSelect(currentPage - 1)}
                        disabled={currentPage === 0}
                        className={`p-4 rounded-full bg-skin-card shadow-xl border border-skin-border text-skin-text hover:bg-skin-accent hover:text-skin-page transition-all pointer-events-auto active:scale-95 ${currentPage === 0 ? 'opacity-20 cursor-not-allowed' : ''}`}
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                </div>
                <div className="absolute inset-y-0 right-0 w-20 z-30 flex items-center justify-end pr-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button
                        onClick={() => currentPage < numPages - 1 && onPageSelect(currentPage + 1)}
                        disabled={currentPage === numPages - 1}
                        className={`p-4 rounded-full bg-skin-card shadow-xl border border-skin-border text-skin-text hover:bg-skin-accent hover:text-skin-page transition-all pointer-events-auto active:scale-95 ${currentPage === numPages - 1 ? 'opacity-20 cursor-not-allowed' : ''}`}
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </div>

                <div className="h-full overflow-auto p-4 custom-scrollbar relative">
                    <div
                        className="relative mx-auto inline-block cursor-crosshair shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] dark:shadow-none rounded-xl touch-none bg-skin-page border-8 border-skin-page transition-shadow"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                        style={{ lineHeight: 0, minWidth: '200px', minHeight: '300px' }}
                    >
                        <Document
                            file={pdfUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            loading={
                                <div className="flex items-center justify-center p-20">
                                    <div className="w-8 h-8 border-4 border-skin-accent/20 border-t-skin-accent rounded-full animate-spin"></div>
                                </div>
                            }
                            error={<div className="text-red-500 font-bold p-20 flex flex-col items-center uppercase tracking-widest text-[10px]"><Search className="w-8 h-8 mb-4 opacity-20" /> Registry Fault</div>}
                            className="flex justify-center"
                        >
                            <Page
                                pageNumber={currentPage + 1}
                                scale={scale}
                                onLoadSuccess={onPageLoadSuccess}
                                renderTextLayer={false}
                                renderAnnotationLayer={false}
                                className="rounded-lg overflow-hidden"
                                loading={null}
                            />
                        </Document>

                        {selection.start && selection.end && (
                            <div style={getSelectionStyle()} />
                        )}
                    </div>
                </div>
            </div>

            {/* ── Mini Map Thumbnails ────────────── */}
            <div className="p-4 border-t border-skin-border overflow-x-auto bg-skin-accent/5 shrink-0 h-36 flex items-center shadow-inner">
                <div className="flex gap-4 mx-auto justify-center min-w-min h-full items-center px-4">
                    {numPages > 0 ? Array.from({ length: numPages }, (_, i) => (
                        <button
                            key={i}
                            onClick={() => onPageSelect(i)}
                            className={`flex-shrink-0 border-4 rounded-xl overflow-hidden transition-all transform hover:scale-105 h-[5.5rem] w-16 relative bg-skin-page ${i === currentPage
                                ? 'border-skin-accent shadow-md shadow-skin-accent/20 scale-110 z-10'
                                : 'border-skin-border opacity-50 hover:opacity-100'
                                }`}
                        >
                            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-skin-muted">
                                {i + 1}
                            </div>
                        </button>
                    )) : (
                        <div className="text-skin-muted text-[10px] font-bold uppercase tracking-widest">Index Loading...</div>
                    )}
                </div>
            </div>
        </CardWrapper>
    );
};

export default PDFViewer;
