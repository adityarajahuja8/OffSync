import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { HiOutlineMenuAlt2, HiOutlineSun, HiOutlineMoon } from 'react-icons/hi';
import NotificationBell from './NotificationBell';

const TopNav = ({ onMenuClick }) => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-navy-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-surface-border">
            <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
                    >
                        <HiOutlineMenuAlt2 className="w-6 h-6" />
                    </button>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                            {getGreeting()}, <span className="text-zenith-500 dark:text-zenith-400">{user?.name?.split(' ')[0]}</span>
                        </h2>
                        <p className="text-xs text-gray-500">
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 rounded-xl bg-white dark:bg-surface border border-gray-200 dark:border-surface-border 
                                 hover:bg-gray-50 dark:hover:bg-surface-light transition-all duration-200"
                        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        {theme === 'dark' ? (
                            <HiOutlineSun className="w-5 h-5 text-amber-400" />
                        ) : (
                            <HiOutlineMoon className="w-5 h-5 text-gray-500" />
                        )}
                    </button>

                    {/* Notification Bell */}
                    <NotificationBell />

                    <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-surface-border">
                        <div className="w-9 h-9 bg-gradient-to-br from-zenith-500 to-accent-violet rounded-full
                            flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                                {user?.name?.charAt(0)?.toUpperCase()}
                            </span>
                        </div>
                        <div className="hidden md:block">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{user?.name}</p>
                            <p className="text-xs text-gray-500 capitalize">{user?.role} • {user?.department}</p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopNav;
