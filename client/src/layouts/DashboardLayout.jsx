import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopNav from '../components/TopNav';

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-navy-900">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <div className="lg:ml-72 min-h-screen flex flex-col">
                <TopNav onMenuClick={() => setSidebarOpen(true)} />

                <main className="flex-1 p-6 animate-fade-in">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
