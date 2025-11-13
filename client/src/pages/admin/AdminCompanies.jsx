import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import axiosInstance from '../../utils/axiosConfig';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import Loading from '../../components/Loading';
import { assets } from '../../assets/assets';

const AdminCompanies = () => {
    const { backendUrl } = useContext(AppContext);
    const { getToken } = useAuth();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [verifiedFilter, setVerifiedFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchCompanies();
    }, [page, search, verifiedFilter]);

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            const token = await getToken();
            const { data } = await axiosInstance.get(`${backendUrl}/api/admin/companies`, {
                params: { page, limit: 10, search, verified: verifiedFilter || undefined },
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setCompanies(data.companies);
                setTotalPages(data.pages);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch companies');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (id) => {
        try {
            const token = await getToken();
            const { data } = await axiosInstance.patch(`${backendUrl}/api/admin/companies/${id}/verify`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                toast.success('Company verified successfully');
                fetchCompanies();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to verify company');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this company? This will also delete all associated jobs and applications.')) return;

        try {
            setDeletingId(id);
            const token = await getToken();
            const { data } = await axiosInstance.delete(`${backendUrl}/api/admin/companies/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                toast.success('Company deleted successfully');
                fetchCompanies();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete company');
        } finally {
            setDeletingId(null);
        }
    };

    if (loading && companies.length === 0) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Companies Management</h1>
                <div className="flex gap-4">
                    <select
                        value={verifiedFilter}
                        onChange={(e) => {
                            setVerifiedFilter(e.target.value);
                            setPage(1);
                        }}
                        className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Companies</option>
                        <option value="true">Verified Only</option>
                        <option value="false">Unverified Only</option>
                    </select>
                    <div className="relative">
                        <img src={assets.search_icon} alt="search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search companies..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Company</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {companies.map((company) => (
                                <tr key={company._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <img src={company.image} alt={company.name} className="w-10 h-10 rounded" />
                                            <p className="font-medium">{company.name}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{company.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{company.location || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            company.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {company.verified ? 'Verified' : 'Unverified'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex gap-2">
                                            {!company.verified && (
                                                <button
                                                    onClick={() => handleVerify(company._id)}
                                                    className="text-green-600 hover:text-green-800 text-sm"
                                                >
                                                    Verify
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(company._id)}
                                                disabled={deletingId === company._id}
                                                className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                            >
                                                <img src={assets.delete_icon} alt="delete" className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {companies.length === 0 && (
                    <div className="text-center py-8 text-gray-500">No companies found</div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 flex justify-between items-center border-t">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 border rounded disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-600">
                            Page {page} of {totalPages}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="px-4 py-2 border rounded disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminCompanies;

