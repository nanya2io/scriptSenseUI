import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import HomePage from './pages/HomePage';
import LandingPage from './pages/LandingPage';
import EvaluationPage from './pages/EvaluationPage';
import SubjectsPage from './pages/SubjectsPage';
import ResultsPage from './pages/ResultsPage';

// NEW: Auth pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SetupPage from './pages/SetupPage';

// NEW: Role-based dashboards
import CustodianDashboard from './pages/CustodianDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import ExternalDashboard from './pages/ExternalDashboard';

// NEW: Auth guard
import ProtectedRoute from './components/ProtectedRoute';

/** Smart landing: unauthenticated → landing page, authenticated → role dashboard */
function RootRedirect() {
    const { isAuthenticated, role, loading } = useAuth();
    if (loading) return null; // wait for localStorage restore
    if (!isAuthenticated) return <Navigate to="/landing" replace />;
    if (role === 'custodian') return <Navigate to="/custodian" replace />;
    return <Navigate to="/teacher" replace />;
}

function UnauthorizedPage() {
    return (
        <div className="min-h-screen bg-skin-page flex items-center justify-center p-8 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-skin-accent/5 rounded-full blur-[120px] pointer-events-none" />

            <CardWrapper className="max-w-md w-full p-12 text-center relative z-10 rounded-[4rem] shadow-2xl border-skin-accent/10">
                <div className="w-24 h-24 bg-red-500/10 rounded-[2rem] flex items-center justify-center text-red-500 mx-auto mb-8">
                    <AlertCircle className="w-12 h-12" />
                </div>
                <h1 className="text-7xl font-bold text-skin-text tracking-tighter mb-4">403</h1>
                <p className="text-sm font-bold text-skin-muted mb-10">You don't have permission to access this page.</p>

                <div className="p-6 bg-red-500/5 rounded-3xl border border-red-500/10 mb-10">
                    <p className="text-[11px] font-bold text-red-600/80 uppercase tracking-widest leading-relaxed">
                        Error 403: Forbidden Access <br />
                        Please log in with appropriate credentials.
                    </p>
                </div>

                <a
                    href="/landing"
                    className="inline-flex items-center gap-3 px-10 py-4 bg-skin-accent text-skin-page text-[10px] font-bold uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-skin-accent/20 hover:scale-105 active:scale-95 transition-all border-b-4 border-skin-accent-dark/20"
                >
                    Back to Login
                </a>
            </CardWrapper>
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <div className="min-h-screen">
                <Routes>
                    {/* ── Public routes ───────────────────────────────────── */}
                    <Route path="/" element={<RootRedirect />} />
                    <Route path="/landing" element={<LandingPage />} />
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/subjects" element={<SubjectsPage />} />
                    <Route path="/results" element={<ResultsPage />} />
                    <Route path="/evaluate/:answersheetId" element={<EvaluationPage />} />

                    {/* ── Auth routes (NEW) ────────────────────────────────── */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/setup" element={<SetupPage />} />
                    <Route path="/unauthorized" element={<UnauthorizedPage />} />

                    {/* ── Role-based dashboards (NEW, protected) ───────────── */}
                    <Route
                        path="/custodian"
                        element={
                            <ProtectedRoute requiredRole="custodian">
                                <CustodianDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/teacher"
                        element={
                            <ProtectedRoute>
                                <TeacherDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/external"
                        element={
                            <ProtectedRoute>
                                <ExternalDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </ThemeProvider>
    );
}

export default App;

