import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import axiosInstance from '../../utils/axiosConfig';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import Loading from '../../components/Loading';

const AdminApplications = () => {
    const { backendUrl } = useContext(AppContext);
    const { getToken } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchApplications();
    }, [page, search, statusFilter]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const token = await getToken();
            const { data } = await axiosInstance.get(`${backendUrl}/api/admin/applications`, {
                params: {
                    page,
                    limit: 10,
                    search,
                    status: statusFilter || undefined
                },
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setApplications(data.applications);
                setTotalPages(data.pages);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch applications');
        } finally {
            setLoading(false);
        }
    };

    if (loading && applications.length === 0) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Applications Management</h1>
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
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                        <option value="interviewed">Interviewed</option>
                        <option value="offered">Offered</option>
                        <option value="hired">Hired</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Applicant</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Job Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Company</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Applied Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {applications.map((app) => (
                                <tr key={app._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            {app.userId?.image && (
                                                <img src={app.userId.image} alt={app.userId.name} className="w-10 h-10 rounded-full" />
                                            )}
                                            <div>
                                                <p className="font-medium">{app.userId?.name || 'Unknown User'}</p>
                                                <p className="text-sm text-gray-600">{app.userId?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">{app.jobId?.title || 'Unknown Job'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{app.companyId?.name || 'Unknown Company'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                            app.status === 'shortlisted' ? 'bg-blue-100 text-blue-800' :
                                            app.status === 'hired' ? 'bg-green-100 text-green-800' :
                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {new Date(app.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {applications.length === 0 && (
                    <div className="text-center py-8 text-gray-500">No applications found</div>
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

export default AdminApplications;

