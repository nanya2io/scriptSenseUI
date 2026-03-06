import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, AlertCircle, BookOpen, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import CardWrapper from '../components/CardWrapper';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            setError('Please enter your email and password.');
            return;
        }
        setLoading(true);
        try {
            const data = await loginUser(form.email, form.password);
            login(data.user, data.token);

            if (data.user.role === 'custodian') {
                navigate('/custodian');
            } else {
                navigate('/teacher');
            }
        } catch (err) {
            const msg = err.response?.data?.error || 'Login failed. Please check your credentials.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-skin-page flex items-center justify-center p-6 relative overflow-hidden transition-all duration-500">
            {/* Ambient Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-skin-accent/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-skin-accent/5 rounded-full blur-[100px] animate-pulse delay-700" />

            <div className="min-h-screen bg-skin-page flex items-center justify-center p-6 md:p-12 relative overflow-hidden transition-all duration-500">
                {/* Ambient Pastel Glows */}
                <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-skin-accent/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-blue-400/5 rounded-full blur-[100px] pointer-events-none" />

                <div className="relative z-10 w-full max-w-md px-4 scale-in-center">
                    <CardWrapper className="p-10 md:p-16 shadow-lg border-skin-border relative overflow-hidden bg-skin-card backdrop-blur-xl rounded-[4rem]">
                        <div className="absolute top-0 left-0 w-full h-2 bg-skin-accent/20" />

                        <div className="mb-12 text-center">
                            <div className="w-20 h-20 bg-skin-page border border-skin-border rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm transition-all">
                                <LogIn className="w-10 h-10 text-skin-accent" />
                            </div>
                            <h1 className="text-4xl font-bold text-skin-text tracking-tighter uppercase mb-4">Sign In</h1>
                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.4em] opacity-60">Answer Script Evaluation Portal</p>
                        </div>

                        {error && (
                            <div className="mb-8 p-5 bg-skin-accent/5 border border-skin-accent/20 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                <AlertCircle className="w-5 h-5 text-skin-accent shrink-0" />
                                <p className="text-xs font-bold text-skin-accent uppercase tracking-widest leading-none">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.3em] ml-2">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        className="w-full bg-skin-page/50 border border-skin-border group-focus-within:border-skin-accent/50 rounded-2xl py-5 pl-16 pr-6 outline-none transition-all text-sm font-bold placeholder:text-skin-muted/40"
                                        placeholder="you@university.edu"
                                        value={form.email}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center px-2">
                                    <label className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.3em]">Password</label>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        className="w-full bg-skin-page/50 border border-skin-border group-focus-within:border-skin-accent/50 rounded-2xl py-5 pl-16 pr-6 outline-none transition-all text-sm font-bold placeholder:text-skin-muted/40"
                                        placeholder="••••••••"
                                        value={form.password}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-4 bg-skin-accent text-white py-6 rounded-3xl font-bold uppercase tracking-[0.2em] shadow-lg hover:scale-[1.02] active:scale-95 transition-all text-sm disabled:opacity-50 mt-4"
                            >
                                {loading ? (
                                    <div className="spinner-white w-5 h-5" />
                                ) : (
                                    <>Sign In <LogIn className="w-5 h-5" /></>
                                )}
                            </button>
                        </form>

                        <div className="mt-12 text-center space-y-4">
                            <p className="text-xs font-bold text-skin-muted uppercase tracking-widest">
                                New faculty member? <Link to="/register" className="text-skin-accent hover:underline ml-2">Register here</Link>
                            </p>
                            <div className="pt-8 border-t border-skin-border/50">
                                <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.2em]">
                                    First time setup? <Link to="/setup" className="text-skin-accent hover:underline ml-1">Create custodian account</Link>
                                </p>
                            </div>
                        </div>
                    </CardWrapper>
                </div>
            </div>
        </div>
    );
}
