import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Analytics = () => {
    const toast = useToast();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/users/stats');
                setStats(res.data.stats);
            } catch (error) {
                toast.error('Failed to load analytics');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <LoadingSkeleton type="cards" />;

    const statusChartData = {
        labels: ['Approved', 'Pending', 'Rejected'],
        datasets: [
            {
                data: [
                    stats?.leaves?.approved || 0,
                    stats?.leaves?.pending || 0,
                    stats?.leaves?.rejected || 0,
                ],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(244, 63, 94, 0.8)',
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(244, 63, 94, 1)',
                ],
                borderWidth: 2,
                hoverOffset: 8,
            },
        ],
    };

    const typeChartData = {
        labels: ['Sick Leave', 'Casual Leave', 'Earned Leave'],
        datasets: [
            {
                label: 'Leave Requests',
                data: [
                    stats?.leaveTypes?.sick || 0,
                    stats?.leaveTypes?.casual || 0,
                    stats?.leaveTypes?.earned || 0,
                ],
                backgroundColor: [
                    'rgba(244, 63, 94, 0.6)',
                    'rgba(245, 158, 11, 0.6)',
                    'rgba(16, 185, 129, 0.6)',
                ],
                borderColor: [
                    'rgba(244, 63, 94, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(16, 185, 129, 1)',
                ],
                borderWidth: 2,
                borderRadius: 8,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: '#9ca3af', font: { family: 'Inter' } },
            },
        },
    };

    const barOptions = {
        ...chartOptions,
        scales: {
            x: {
                ticks: { color: '#6b7280' },
                grid: { color: 'rgba(255,255,255,0.05)' },
            },
            y: {
                ticks: { color: '#6b7280', stepSize: 1 },
                grid: { color: 'rgba(255,255,255,0.05)' },
            },
        },
    };

    return (
        <div className="space-y-8 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Analytics</h1>
                <p className="text-gray-500 text-sm mt-1">Leave trends and insights</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Requests', value: stats?.leaves?.total || 0, color: 'text-zenith-500 dark:text-zenith-400' },
                    { label: 'Approval Rate', value: stats?.leaves?.total ? `${Math.round((stats.leaves.approved / stats.leaves.total) * 100)}%` : '0%', color: 'text-emerald-500 dark:text-emerald-400' },
                    { label: 'Total Users', value: stats?.users?.total || 0, color: 'text-cyan-500 dark:text-cyan-400' },
                    { label: 'Pending Review', value: stats?.leaves?.pending || 0, color: 'text-amber-500 dark:text-amber-400' },
                ].map((s, i) => (
                    <div key={i} className="card-glow text-center">
                        <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                        <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Leave Status Distribution</h3>
                    <div className="h-72 flex items-center justify-center">
                        <Doughnut data={statusChartData} options={chartOptions} />
                    </div>
                </div>
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Leave Type Breakdown</h3>
                    <div className="h-72">
                        <Bar data={typeChartData} options={barOptions} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
