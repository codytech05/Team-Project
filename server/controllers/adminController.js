import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import Service from '../models/Service.js';
import bcrypt from 'bcryptjs';

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCompanies,
            totalJobs,
            totalApplications,
            activeJobs,
            pendingApplications,
            verifiedCompanies
        ] = await Promise.all([
            User.countDocuments({ isAdmin: false }),
            Company.countDocuments(),
            Job.countDocuments(),
            JobApplication.countDocuments(),
            Job.countDocuments({ status: 'active', visible: true }),
            JobApplication.countDocuments({ status: 'pending' }),
            Company.countDocuments({ verified: true })
        ]);

        // Get recent activity
        const recentJobs = await Job.find()
            .populate('companyId', 'name image')
            .sort({ createdAt: -1 })
            .limit(5);

        const recentApplications = await JobApplication.find()
            .populate('userId', 'name email')
            .populate('jobId', 'title')
            .populate('companyId', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalCompanies,
                totalJobs,
                totalApplications,
                activeJobs,
                pendingApplications,
                verifiedCompanies
            },
            recentJobs,
            recentApplications
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// User Management
export const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const skip = (page - 1) * limit;

        const query = {
            isAdmin: false,
            ...(search && {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            })
        };

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            users,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('-password');

        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, user });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByIdAndUpdate(id, req.body, { new: true }).select('-password');

        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, message: 'User updated successfully', user });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Don't allow deleting admin users
        const user = await User.findById(id);
        if (user && user.isAdmin) {
            return res.json({ success: false, message: 'Cannot delete admin user' });
        }

        await User.findByIdAndDelete(id);
        await JobApplication.deleteMany({ userId: id });

        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Company Management
export const getAllCompanies = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', verified } = req.query;
        const skip = (page - 1) * limit;

        const query = {
            ...(search && {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            }),
            ...(verified !== undefined && { verified: verified === 'true' })
        };

        const companies = await Company.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Company.countDocuments(query);

        res.json({
            success: true,
            companies,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = await Company.findById(id).select('-password');

        if (!company) {
            return res.json({ success: false, message: 'Company not found' });
        }

        // Get company stats
        const jobCount = await Job.countDocuments({ companyId: id });
        const applicationCount = await JobApplication.countDocuments({ companyId: id });

        res.json({
            success: true,
            company,
            stats: {
                jobCount,
                applicationCount
            }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const company = await Company.findByIdAndUpdate(id, req.body, { new: true }).select('-password');

        if (!company) {
            return res.json({ success: false, message: 'Company not found' });
        }

        res.json({ success: true, message: 'Company updated successfully', company });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteCompany = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Delete company and related data
        await Company.findByIdAndDelete(id);
        await Job.deleteMany({ companyId: id });
        await JobApplication.deleteMany({ companyId: id });

        res.json({ success: true, message: 'Company deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const verifyCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const company = await Company.findByIdAndUpdate(
            id,
            { verified: true },
            { new: true }
        ).select('-password');

        if (!company) {
            return res.json({ success: false, message: 'Company not found' });
        }

        res.json({ success: true, message: 'Company verified successfully', company });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Job Management
export const getAllJobsAdmin = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status, visible } = req.query;
        const skip = (page - 1) * limit;

        const query = {
            ...(search && {
                $or: [
                    { title: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ]
            }),
            ...(status && { status }),
            ...(visible !== undefined && { visible: visible === 'true' })
        };

        const jobs = await Job.find(query)
            .populate('companyId', 'name email image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Job.countDocuments(query);

        res.json({
            success: true,
            jobs,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateJobAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const job = await Job.findByIdAndUpdate(id, req.body, { new: true })
            .populate('companyId', 'name email image');

        if (!job) {
            return res.json({ success: false, message: 'Job not found' });
        }

        res.json({ success: true, message: 'Job updated successfully', job });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteJobAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        await Job.findByIdAndDelete(id);
        await JobApplication.deleteMany({ jobId: id });

        res.json({ success: true, message: 'Job deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Application Management
export const getAllApplicationsAdmin = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status } = req.query;
        const skip = (page - 1) * limit;

        const query = {
            ...(status && { status })
        };

        let applications = await JobApplication.find(query)
            .populate('userId', 'name email image')
            .populate('jobId', 'title companyId')
            .populate('companyId', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Filter by search if provided
        if (search) {
            applications = applications.filter(app => {
                const userName = app.userId?.name?.toLowerCase() || '';
                const userEmail = app.userId?.email?.toLowerCase() || '';
                const jobTitle = app.jobId?.title?.toLowerCase() || '';
                const searchLower = search.toLowerCase();
                return userName.includes(searchLower) || 
                       userEmail.includes(searchLower) || 
                       jobTitle.includes(searchLower);
            });
        }

        const total = await JobApplication.countDocuments(query);

        res.json({
            success: true,
            applications,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Service Management
export const getAllServicesAdmin = async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 });
        res.json({ success: true, services });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const createServiceAdmin = async (req, res) => {
    try {
        const service = await Service.create(req.body);
        res.json({ success: true, message: 'Service created successfully', service });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateServiceAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.findByIdAndUpdate(id, req.body, { new: true });

        if (!service) {
            return res.json({ success: false, message: 'Service not found' });
        }

        res.json({ success: true, message: 'Service updated successfully', service });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteServiceAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        await Service.findByIdAndDelete(id);
        res.json({ success: true, message: 'Service deleted successfully' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

