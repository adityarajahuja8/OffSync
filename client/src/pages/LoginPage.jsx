import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineSun, HiOutlineMoon } from 'react-icons/hi';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const toast = useToast();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.warning('Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            const userData = await login(email, password);
            toast.success('Welcome back!');
            if (!userData.isApproved) {
                navigate('/pending-approval');
            } else {
                const routes = { admin: '/admin', manager: '/manager', employee: '/dashboard' };
                navigate(routes[userData.role] || '/dashboard');
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Invalid email or password';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 via-gray-50 to-white dark:from-slate-900 dark:via-navy-900 dark:to-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Theme Toggle */}
            <button onClick={toggleTheme}
                className="absolute top-6 right-6 z-20 p-3 rounded-xl 
                    bg-gray-200 hover:bg-gray-300 dark:bg-white/10 dark:hover:bg-white/20 
                    backdrop-blur-sm border border-gray-300 dark:border-white/10
                    transition-all duration-200 text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white">
                {theme === 'dark' ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
            </button>

            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-zenith-500/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-violet/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-zenith-600/5 rounded-full blur-3xl" />
                {/* Grid lines */}
                <div className="absolute inset-0 opacity-[0.03]"
                    style={{ backgroundImage: 'linear-gradient(#888 1px, transparent 1px), linear-gradient(90deg, #888 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Logo & Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-gradient-to-br from-zenith-500 via-zenith-600 to-accent-violet rounded-xl
                            flex items-center justify-center shadow-glow rotate-3 hover:rotate-0 transition-transform duration-300">
                            <span className="text-white font-black text-xl tracking-tight">O</span>
                        </div>
                        <span className="text-2xl font-black text-gray-800 dark:text-white tracking-tight">Off<span className="text-zenith-500 dark:text-zenith-400">Sync</span></span>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Welcome back</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Enter your credentials to access your workspace</p>
                </div>

                {/* Card */}
                <div className="bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-gray-200 dark:border-white/10 rounded-3xl p-8 shadow-xl dark:shadow-2xl
                    hover:border-gray-300 dark:hover:border-white/15 transition-all duration-500">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email address</label>
                            <div className="relative group">
                                <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-zenith-500 dark:group-focus-within:text-zenith-400 w-5 h-5 transition-colors" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3.5 pl-12
                                        text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 
                                        focus:outline-none focus:border-zenith-500 dark:focus:border-zenith-500/50 focus:ring-2 focus:ring-zenith-500/20
                                        transition-all duration-200"
                                    placeholder="you@company.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
                            <div className="relative group">
                                <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-zenith-500 dark:group-focus-within:text-zenith-400 w-5 h-5 transition-colors" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3.5 pl-12 pr-12
                                        text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 
                                        focus:outline-none focus:border-zenith-500 dark:focus:border-zenith-500/50 focus:ring-2 focus:ring-zenith-500/20
                                        transition-all duration-200"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
                                >
                                    {showPassword ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full bg-gradient-to-r from-zenith-600 to-zenith-500 hover:from-zenith-500 hover:to-zenith-400
                                text-white font-semibold py-3.5 rounded-xl transition-all duration-300 shadow-glow hover:shadow-lg
                                active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                            {loading ? (
                                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
                            ) : ('Sign In →')}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/10 text-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-zenith-500 dark:text-zenith-400 hover:text-zenith-600 dark:hover:text-zenith-300 font-semibold transition-colors">
                                Create one
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-8">
                    © 2026 OffSync · Workforce Management Platform
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
