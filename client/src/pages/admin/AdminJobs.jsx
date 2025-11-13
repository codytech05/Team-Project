import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import axiosInstance from '../../utils/axiosConfig';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import Loading from '../../components/Loading';
import { assets } from '../../assets/assets';

const AdminJobs = () => {
    const { backendUrl } = useContext(AppContext);
    const { getToken } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [visibleFilter, setVisibleFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchJobs();
    }, [page, search, statusFilter, visibleFilter]);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const token = await getToken();
            const { data } = await axiosInstance.get(`${backendUrl}/api/admin/jobs`, {
                params: {
                    page,
                    limit: 10,
                    search,
                    status: statusFilter || undefined,
                    visible: visibleFilter || undefined
                },
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setJobs(data.jobs);
                setTotalPages(data.pages);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch jobs');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this job? This will also delete all associated applications.')) return;

        try {
            setDeletingId(id);
            const token = await getToken();
            const { data } = await axiosInstance.delete(`${backendUrl}/api/admin/jobs/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                toast.success('Job deleted successfully');
                fetchJobs();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete job');
        } finally {
            setDeletingId(null);
        }
    };

    const handleToggleVisibility = async (id, currentVisible) => {
        try {
            const token = await getToken();
            const { data } = await axiosInstance.put(`${backendUrl}/api/admin/jobs/${id}`, {
                visible: !currentVisible
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                toast.success('Job visibility updated');
                fetchJobs();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update job');
        }
    };

    if (loading && jobs.length === 0) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Jobs Management</h1>
                <div className="flex gap-4">
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                        className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="closed">Closed</option>
                        <option value="draft">Draft</option>
                    </select>
                    <select
                        value={visibleFilter}
                        onChange={(e) => {
                            setVisibleFilter(e.target.value);
                            setPage(1);
                        }}
                        className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Visibility</option>
                        <option value="true">Visible</option>
                        <option value="false">Hidden</option>
                    </select>
                    <div className="relative">
                        <img src={assets.search_icon} alt="search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search jobs..."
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Job Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Company</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Visible</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {jobs.map((job) => (
                                <tr key={job._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <p className="font-medium">{job.title}</p>
                                        <p className="text-sm text-gray-600">{job.category}</p>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            {job.companyId?.image && (
                                                <img src={job.companyId.image} alt={job.companyId.name} className="w-8 h-8 rounded" />
                                            )}
                                            <span className="text-sm">{job.companyId?.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{job.location}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            job.status === 'active' ? 'bg-green-100 text-green-800' :
                                            job.status === 'closed' ? 'bg-red-100 text-red-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {job.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <button
                                            onClick={() => handleToggleVisibility(job._id, job.visible)}
                                            className={`px-2 py-1 rounded text-xs ${
                                                job.visible ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}
                                        >
                                            {job.visible ? 'Visible' : 'Hidden'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <button
                                            onClick={() => handleDelete(job._id)}
                                            disabled={deletingId === job._id}
                                            className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                        >
                                            <img src={assets.delete_icon} alt="delete" className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {jobs.length === 0 && (
                    <div className="text-center py-8 text-gray-500">No jobs found</div>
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

export default AdminJobs;

