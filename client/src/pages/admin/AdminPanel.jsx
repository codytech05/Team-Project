import { useContext, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { assets } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import { useAuth, useUser } from '@clerk/clerk-react';
import axiosInstance from '../../utils/axiosConfig';
import { toast } from 'react-toastify';

const AdminPanel = () => {
    const navigate = useNavigate();
    const { backendUrl } = useContext(AppContext);
    const { user } = useUser();
    const { getToken, signOut } = useAuth();

    useEffect(() => {
        checkAdminAccess();
        // Redirect to dashboard if on /admin
        if (window.location.pathname === '/admin') {
            navigate('/admin/dashboard');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const checkAdminAccess = async () => {
        try {
            const token = await getToken();
            const { data } = await axiosInstance.get(`${backendUrl}/api/admin/dashboard/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!data.success) {
                toast.error('Access denied. Admin privileges required.');
                navigate('/');
            }
        } catch (error) {
            if (error.response?.status === 403 || error.response?.status === 401) {
                toast.error('Access denied. Admin privileges required.');
                navigate('/');
            }
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <div className='min-h-screen bg-gray-50'>
            {/* Navbar for Admin Panel */}
            <div className='shadow py-4 bg-white'>
                <div className='px-5 flex justify-between items-center'>
                    <img onClick={() => navigate('/')} className='max-sm:w-32 cursor-pointer' src={assets.logo} alt="" />
                    {user && (
                        <div className='flex items-center gap-3'>
                            <p className='max-sm:hidden'>Admin: {user.firstName || user.emailAddresses[0]?.emailAddress}</p>
                            <div className='relative group'>
                                <img className='w-8 border rounded-full' src={user.imageUrl} alt="" />
                                <div className='absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-12'>
                                    <ul className='list-none m-0 p-2 bg-white rounded-md border text-sm'>
                                        <li onClick={handleLogout} className='py-1 px-2 cursor-pointer pr-10 hover:bg-gray-100'>Logout</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className='flex items-start'>
                {/* Left Sidebar */}
                <div className='inline-block min-h-screen border-r-2 bg-white'>
                    <ul className='flex flex-col items-start pt-5 text-gray-800'>
                        <NavLink
                            className={({ isActive }) =>
                                `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${
                                    isActive && 'bg-blue-100 border-r-4 border-blue-500'
                                }`
                            }
                            to={'/admin/dashboard'}
                        >
                            <img className='min-w-4' src={assets.home_icon} alt="" />
                            <p className='max-sm:hidden'>Dashboard</p>
                        </NavLink>

                        <NavLink
                            className={({ isActive }) =>
                                `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${
                                    isActive && 'bg-blue-100 border-r-4 border-blue-500'
                                }`
                            }
                            to={'/admin/users'}
                        >
                            <img className='min-w-4' src={assets.users_icon} alt="" />
                            <p className='max-sm:hidden'>Users</p>
                        </NavLink>

                        <NavLink
                            className={({ isActive }) =>
                                `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${
                                    isActive && 'bg-blue-100 border-r-4 border-blue-500'
                                }`
                            }
                            to={'/admin/companies'}
                        >
                            <img className='min-w-4' src={assets.company_icon} alt="" />
                            <p className='max-sm:hidden'>Companies</p>
                        </NavLink>

                        <NavLink
                            className={({ isActive }) =>
                                `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${
                                    isActive && 'bg-blue-100 border-r-4 border-blue-500'
                                }`
                            }
                            to={'/admin/jobs'}
                        >
                            <img className='min-w-4' src={assets.suitcase_icon} alt="" />
                            <p className='max-sm:hidden'>Jobs</p>
                        </NavLink>

                        <NavLink
                            className={({ isActive }) =>
                                `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${
                                    isActive && 'bg-blue-100 border-r-4 border-blue-500'
                                }`
                            }
                            to={'/admin/applications'}
                        >
                            <img className='min-w-4' src={assets.person_tick_icon} alt="" />
                            <p className='max-sm:hidden'>Applications</p>
                        </NavLink>

                        <NavLink
                            className={({ isActive }) =>
                                `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${
                                    isActive && 'bg-blue-100 border-r-4 border-blue-500'
                                }`
                            }
                            to={'/admin/services'}
                        >
                            <img className='min-w-4' src={assets.add_icon} alt="" />
                            <p className='max-sm:hidden'>Services</p>
                        </NavLink>
                    </ul>
                </div>

                <div className='flex-1 h-full p-2 sm:p-5'>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;

