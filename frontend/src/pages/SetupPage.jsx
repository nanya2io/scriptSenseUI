import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Mail, Lock, User, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { seedCustodian } from '../services/api';
import CardWrapper from '../components/CardWrapper';

/**
 * SetupPage – one-time custodian account creation.
 * Only works if no custodian exists in the system.
 */
export default function SetupPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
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
        if (!name || !email || !password) { setError('All fields are required.'); return; }
        if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

        setLoading(true);
        try {
            await seedCustodian(name, email, password);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            setError(err.response?.data?.error || 'Setup failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-skin-page flex items-center justify-center p-6 relative overflow-hidden transition-all duration-500">
            {/* Ambient Background Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-skin-accent/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-skin-accent/5 rounded-full blur-[100px] animate-pulse delay-700" />

            <div className="w-full max-w-[480px] relative z-10">
                {/* Brand Header */}
                <div className="text-center mb-10 group cursor-default">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-skin-accent rounded-3xl mb-6 shadow-2xl shadow-skin-accent/30 group-hover:scale-110 transition-transform duration-500">
                        <Shield className="w-10 h-10 text-skin-page" />
                    </div>
                    <h1 className="text-4xl font-bold text-skin-text tracking-tighter leading-none mb-2">
                        ScriptSense Setup
                    </h1>
                    <p className="text-[10px] font-bold text-skin-muted uppercase tracking-[0.3em] ml-1 opacity-60">Create the initial Custodian account</p>
                </div>

                {/* Main Setup Card */}
                <CardWrapper className="p-12 shadow-2xl border-skin-accent/10 relative overflow-hidden rounded-[4rem]">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-skin-accent to-transparent" />

                    <div className="bg-skin-accent/5 border border-skin-accent/10 rounded-3xl px-6 py-5 mb-10 text-skin-accent text-[11px] font-bold uppercase tracking-[0.2em] leading-loose text-center">
                        This is a one-time setup page. <br />
                        Once the first custodian is registered, you cannot use this page again.
                    </div>

                    {success ? (
                        <div className="flex flex-col items-center gap-6 py-10 text-center animate-in fade-in zoom-in-95 duration-500">
                            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center border-4 border-emerald-500/20">
                                <CheckCircle className="w-10 h-10 text-emerald-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-skin-text">Setup Complete</h3>
                                <p className="text-[10px] font-bold text-skin-muted uppercase tracking-widest">Redirecting to login...</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="flex items-center gap-3 bg-red-500/10 border border-red-200 rounded-2xl px-5 py-4 mb-6 text-red-600 text-[10px] font-black uppercase tracking-widest animate-in fade-in slide-in-from-top-2">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                    {error}
                                </div>
                            )}
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-5">
                                    {[
                                        { name: 'name', label: 'Full Name', type: 'text', icon: User, placeholder: 'Administrator Name' },
                                        { name: 'email', label: 'Email Address', type: 'email', icon: Mail, placeholder: 'admin@university.edu' },
                                        { name: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: 'Min. 6 characters' },
                                        { name: 'confirmPassword', label: 'Confirm Password', type: 'password', icon: Lock, placeholder: 'Repeat key' },
                                    ].map(({ name, label, type, icon: Icon, placeholder }) => (
                                        <div key={name}>
                                            <label className="block text-[10px] font-bold text-skin-muted uppercase tracking-widest mb-2 ml-1">
                                                {label}
                                            </label>
                                            <div className="relative group">
                                                <Icon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-skin-muted group-focus-within:text-skin-accent transition-colors" />
                                                <input
                                                    type={type}
                                                    name={name}
                                                    value={form[name]}
                                                    onChange={handleChange}
                                                    placeholder={placeholder}
                                                    className="w-full bg-skin-page border border-skin-border rounded-2xl pl-14 pr-5 py-3.5 text-sm font-bold text-skin-text placeholder-skin-muted/50 focus:outline-none focus:border-skin-accent focus:ring-4 focus:ring-skin-accent/5 transition-all"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-skin-accent text-skin-page font-bold text-sm uppercase tracking-widest py-4 rounded-3xl shadow-lg shadow-skin-accent/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 mt-4"
                                >
                                    {loading ? (
                                        <div className="spinner-white w-5 h-5" />
                                    ) : (
                                        <> <Shield className="w-5 h-5" /> Create Custodian Account</>
                                    )}
                                </button>
                            </form>
                            <div className="mt-10 pt-8 border-t border-skin-border text-center">
                                <p className="text-[10px] font-bold text-skin-muted uppercase tracking-widest">
                                    Already set up? <br />
                                    <Link to="/login" className="text-skin-accent hover:underline flex items-center justify-center gap-1 mt-1 transition-all">
                                        Sign in <ArrowRight className="w-3 h-3" />
                                    </Link>
                                </p>
                            </div>
                        </>
                    )}
                </CardWrapper>
            </div>
        </div>
    );
}
