import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/Toast';
import api from '../utils/api';
import { HiOutlineCurrencyRupee, HiOutlineDocumentText, HiOutlinePhotograph } from 'react-icons/hi';

const ApplyReimbursement = () => {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || !description) {
            toast.warning('Please fill in amount and description');
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('amount', amount);
            formData.append('description', description);
            if (bill) formData.append('bill', bill);

            await api.post('/reimbursements', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Reimbursement request submitted!');
            navigate('/my-reimbursements');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto animate-slide-up">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Apply for Reimbursement</h1>
                <p className="text-gray-500 text-sm mt-1">Submit your expense for approval</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount (₹)</label>
                        <div className="relative">
                            <HiOutlineCurrencyRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="number"
                                min="1"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="input-field pl-12"
                                placeholder="Enter amount"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                        <div className="relative">
                            <HiOutlineDocumentText className="absolute left-4 top-4 text-gray-400 w-5 h-5" />
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="input-field pl-12 min-h-[120px] resize-none"
                                placeholder="Describe the expense"
                                maxLength={500}
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1 text-right">{description.length}/500</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bill / Receipt (Optional)</label>
                        <div className="relative">
                            <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-gray-300 dark:border-surface-border 
                                          cursor-pointer hover:border-zenith-500/50 transition-colors bg-gray-50 dark:bg-navy-800">
                                <HiOutlinePhotograph className="w-8 h-8 text-gray-400" />
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                        {bill ? bill.name : 'Click to upload'}
                                    </p>
                                    <p className="text-xs text-gray-400">JPG, PNG or PDF (max 5MB)</p>
                                </div>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) => setBill(e.target.files[0])}
                                    className="hidden"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                            {loading ? (
                                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</>
                            ) : ('Submit Request')}
                        </button>
                        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ApplyReimbursement;
