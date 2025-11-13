import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import axiosInstance from '../../utils/axiosConfig';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import Loading from '../../components/Loading';

const AdminDashboard = () => {
    const { backendUrl } = useContext(AppContext);
    const { getToken } = useAuth();
    const [stats, setStats] = useState(null);
    const [recentJobs, setRecentJobs] = useState([]);
    const [recentApplications, setRecentApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = await getToken();
            const { data } = await axiosInstance.get(`${backendUrl}/api/admin/dashboard/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setStats(data.stats);
                setRecentJobs(data.recentJobs || []);
                setRecentApplications(data.recentApplications || []);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loading />;

    const statCards = [
        { title: 'Total Users', value: stats?.totalUsers || 0, color: 'bg-blue-500' },
        { title: 'Total Companies', value: stats?.totalCompanies || 0, color: 'bg-green-500' },
        { title: 'Total Jobs', value: stats?.totalJobs || 0, color: 'bg-purple-500' },
        { title: 'Total Applications', value: stats?.totalApplications || 0, color: 'bg-orange-500' },
        { title: 'Active Jobs', value: stats?.activeJobs || 0, color: 'bg-teal-500' },
        { title: 'Pending Applications', value: stats?.pendingApplications || 0, color: 'bg-yellow-500' },
        { title: 'Verified Companies', value: stats?.verifiedCompanies || 0, color: 'bg-indigo-500' }
    ];

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((stat, index) => (
                    <div key={index} className={`${stat.color} rounded-lg p-6 text-white shadow-lg`}>
                        <h3 className="text-lg font-semibold mb-2">{stat.title}</h3>
                        <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Jobs */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">Recent Jobs</h2>
                    <div className="space-y-4">
                        {recentJobs.length > 0 ? (
                            recentJobs.map((job) => (
                                <div key={job._id} className="border-b pb-3 last:border-b-0">
                                    <div className="flex items-center gap-3">
                                        {job.companyId?.image && (
                                            <img src={job.companyId.image} alt={job.companyId.name} className="w-10 h-10 rounded" />
                                        )}
                                        <div className="flex-1">
                                            <h3 className="font-semibold">{job.title}</h3>
                                            <p className="text-sm text-gray-600">{job.companyId?.name}</p>
                                            <p className="text-xs text-gray-500">{new Date(job.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            job.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {job.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500">No recent jobs</p>
                        )}
                    </div>
                </div>

                {/* Recent Applications */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">Recent Applications</h2>
                    <div className="space-y-4">
                        {recentApplications.length > 0 ? (
                            recentApplications.map((app) => (
                                <div key={app._id} className="border-b pb-3 last:border-b-0">
                                    <div className="flex items-center gap-3">
                                        {app.userId?.image && (
                                            <img src={app.userId.image} alt={app.userId.name} className="w-10 h-10 rounded-full" />
                                        )}
                                        <div className="flex-1">
                                            <h3 className="font-semibold">{app.userId?.name || 'Unknown User'}</h3>
                                            <p className="text-sm text-gray-600">{app.jobId?.title || 'Unknown Job'}</p>
                                            <p className="text-xs text-gray-500">{new Date(app.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                            app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {app.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500">No recent applications</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

