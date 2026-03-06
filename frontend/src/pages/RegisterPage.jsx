import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, AlertCircle, CheckCircle, BookOpen, ArrowLeft, Building2, Shield } from 'lucide-react';
import { registerFaculty } from '../services/api';
import CardWrapper from '../components/CardWrapper';

export default function RegisterPage() {
    const navigate = useNavigate();

    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', department: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { name, email, password, confirmPassword } = form;

        if (!name || !email || !password || !confirmPassword) {
            setError('All fields are required.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            await registerFaculty(name, email, password, form.department.trim() || undefined);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            const msg = err.response?.data?.error || 'Registration failed. Please try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-skin-page flex items-center justify-center p-6 relative overflow-hidden transition-all duration-500">
            {/* Ambient Background Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-skin-accent/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-skin-accent/5 rounded-full blur-[100px] animate-pulse delay-700" />

            <div className="min-h-screen bg-skin-page flex items-center justify-center p-6 md:p-12 relative overflow-hidden transition-all duration-500">
                {/* Ambient Pastel Glows */}
                <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-skin-accent/10 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute -bottom-[10%] -right-[10%] w-[45%] h-[45%] bg-blue-400/5 rounded-full blur-[100px] pointer-events-none" />

                <div className="relative z-10 w-full max-w-lg px-4 scale-in-center">
                    <CardWrapper className="p-10 md:p-16 shadow-lg border-skin-border relative overflow-hidden bg-skin-card backdrop-blur-xl rounded-[4rem]">
                        <div className="absolute top-0 left-0 w-full h-2 bg-skin-accent/20" />

                        <div className="mb-10 text-center">
                            <div className="w-20 h-20 bg-skin-page border border-skin-border rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
                                <UserPlus className="w-10 h-10 text-skin-accent" />
                            </div>
                            <h1 className="text-4xl font-bold text-skin-text tracking-tighter uppercase mb-4">Faculty Registration</h1>
                            <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.4em] opacity-60">Create Faculty Account</p>
                        </div>

                        {error && (
                            <div className="mb-8 p-5 bg-skin-accent/5 border border-skin-accent/20 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                <AlertCircle className="w-5 h-5 text-skin-accent shrink-0" />
                                <p className="text-xs font-bold text-skin-accent uppercase tracking-widest leading-none">{error}</p>
                            </div>
                        )}

                        {success ? (
                            <div className="py-12 text-center space-y-8 animate-in zoom-in-95 duration-500">
                                <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-10 shadow-lg shadow-emerald-500/10">
                                    <CheckCircle className="w-12 h-12 text-emerald-500" />
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-2xl font-bold text-emerald-500 uppercase tracking-tighter">Registration Successful</h3>
                                    <p className="text-sm font-bold text-skin-muted uppercase tracking-widest">Your account has been created.</p>
                                </div>
                                <button
                                    onClick={() => navigate('/login')}
                                    className="w-full bg-emerald-500 text-white py-6 rounded-3xl font-bold uppercase tracking-[0.2em] shadow-lg hover:scale-[1.02] transition-all"
                                >
                                    Sign In
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-4">
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                                            <User className="w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                        </div>
                                        <input
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Full Name"
                                            value={form.name}
                                            onChange={handleChange}
                                            className="w-full bg-skin-page/50 border border-skin-border/50 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold placeholder:text-skin-muted/50 focus:outline-none focus:ring-2 focus:ring-skin-accent/20 focus:border-skin-accent transition-all"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                                            <Mail className="w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                        </div>
                                        <input
                                            name="email"
                                            type="email"
                                            required
                                            placeholder="Email Address"
                                            value={form.email}
                                            onChange={handleChange}
                                            className="w-full bg-skin-page/50 border border-skin-border/50 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold placeholder:text-skin-muted/50 focus:outline-none focus:ring-2 focus:ring-skin-accent/20 focus:border-skin-accent transition-all"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                                            <Building2 className="w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                        </div>
                                        <input
                                            name="department"
                                            type="text"
                                            placeholder="Department"
                                            value={form.department}
                                            onChange={handleChange}
                                            className="w-full bg-skin-page/50 border border-skin-border/50 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold placeholder:text-skin-muted/50 focus:outline-none focus:ring-2 focus:ring-skin-accent/20 focus:border-skin-accent transition-all"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                                                <Lock className="w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                            </div>
                                            <input
                                                name="password"
                                                type="password"
                                                required
                                                placeholder="Password"
                                                value={form.password}
                                                onChange={handleChange}
                                                className="w-full bg-skin-page/50 border border-skin-border/50 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold placeholder:text-skin-muted/50 focus:outline-none focus:ring-2 focus:ring-skin-accent/20 focus:border-skin-accent transition-all"
                                            />
                                        </div>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                                                <Shield className="w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                            </div>
                                            <input
                                                name="confirmPassword"
                                                type="password"
                                                required
                                                placeholder="Confirm Password"
                                                value={form.confirmPassword}
                                                onChange={handleChange}
                                                className="w-full bg-skin-page/50 border border-skin-border/50 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold placeholder:text-skin-muted/50 focus:outline-none focus:ring-2 focus:ring-skin-accent/20 focus:border-skin-accent transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-skin-accent text-skin-page font-bold text-sm uppercase tracking-widest py-6 rounded-3xl shadow-lg shadow-skin-accent/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 mt-8"
                                >
                                    {loading ? (
                                        <div className="spinner-white w-5 h-5" />
                                    ) : (
                                        <>
                                            <UserPlus className="w-5 h-5" />
                                            Register
                                        </>
                                    )}
                                </button>

                                <div className="mt-8 pt-6 border-t border-skin-border/50 text-center">
                                    <p className="text-[10px] font-bold text-skin-muted uppercase tracking-widest">
                                        Already have an account?{' '}
                                        <Link to="/login" className="text-skin-accent hover:underline font-bold ml-1 transition-all">
                                            Sign in
                                        </Link>
                                    </p>
                                </div>
                            </form>
                        )}
                    </CardWrapper>
                </div>
            </div>
        </div>
    );
}
