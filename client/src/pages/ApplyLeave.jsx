import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/Toast';
import api from '../utils/api';
import { HiOutlineCalendar, HiOutlineDocumentText } from 'react-icons/hi';

const ApplyLeave = () => {
    const [form, setForm] = useState({
        leaveType: 'casual', startDate: '', endDate: '', reason: '',
    });
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.startDate || !form.endDate || !form.reason) {
            toast.warning('Please fill in all fields');
            return;
        }
        if (new Date(form.endDate) < new Date(form.startDate)) {
            toast.error('End date cannot be before start date');
            return;
        }
        setLoading(true);
        try {
            await api.post('/leaves', form);
            toast.success('Leave application submitted!');
            navigate('/my-leaves');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to apply leave');
        } finally {
            setLoading(false);
        }
    };

    const calculateDays = () => {
        if (form.startDate && form.endDate) {
            const diff = new Date(form.endDate) - new Date(form.startDate);
            const days = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
            return days > 0 ? days : 0;
        }
        return 0;
    };

    return (
        <div className="max-w-2xl mx-auto animate-slide-up">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Apply for Leave</h1>
                <p className="text-gray-500 text-sm mt-1">Submit your leave request for manager approval</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Leave Type</label>
                        <select name="leaveType" value={form.leaveType} onChange={handleChange} className="input-field">
                            <option value="casual">🏖️ Casual Leave</option>
                            <option value="sick">🏥 Sick Leave</option>
                            <option value="earned">📅 Earned Leave</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
                            <div className="relative">
                                <HiOutlineCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input type="date" name="startDate" value={form.startDate} onChange={handleChange}
                                    className="input-field pl-12" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
                            <div className="relative">
                                <HiOutlineCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input type="date" name="endDate" value={form.endDate} onChange={handleChange}
                                    className="input-field pl-12" />
                            </div>
                        </div>
                    </div>

                    {calculateDays() > 0 && (
                        <div className="bg-zenith-500/10 border border-zenith-500/20 rounded-xl px-4 py-3
                            flex items-center gap-2 text-sm text-zenith-500 dark:text-zenith-400 animate-fade-in">
                            <HiOutlineCalendar className="w-4 h-4" />
                            You're requesting <strong>{calculateDays()} day{calculateDays() > 1 ? 's' : ''}</strong> of leave
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Reason</label>
                        <div className="relative">
                            <HiOutlineDocumentText className="absolute left-4 top-4 text-gray-500 w-5 h-5" />
                            <textarea name="reason" value={form.reason} onChange={handleChange}
                                className="input-field pl-12 min-h-[120px] resize-none"
                                placeholder="Provide a brief reason for your leave..."
                                maxLength={500} />
                        </div>
                        <p className="text-xs text-gray-500 mt-1 text-right">{form.reason.length}/500</p>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                            {loading ? (
                                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</>
                            ) : (
                                'Submit Application'
                            )}
                        </button>
                        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ApplyLeave;
