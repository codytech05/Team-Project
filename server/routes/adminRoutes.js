import express from 'express';
import {
    getDashboardStats,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany,
    verifyCompany,
    getAllJobsAdmin,
    updateJobAdmin,
    deleteJobAdmin,
    getAllApplicationsAdmin,
    getAllServicesAdmin,
    createServiceAdmin,
    updateServiceAdmin,
    deleteServiceAdmin
} from '../controllers/adminController.js';
import { protectAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

// All admin routes are protected
router.use(protectAdmin);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// User Management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Company Management
router.get('/companies', getAllCompanies);
router.get('/companies/:id', getCompanyById);
router.put('/companies/:id', updateCompany);
router.delete('/companies/:id', deleteCompany);
router.patch('/companies/:id/verify', verifyCompany);

// Job Management
router.get('/jobs', getAllJobsAdmin);
router.put('/jobs/:id', updateJobAdmin);
router.delete('/jobs/:id', deleteJobAdmin);

// Application Management
router.get('/applications', getAllApplicationsAdmin);

// Service Management
router.get('/services', getAllServicesAdmin);
router.post('/services', createServiceAdmin);
router.put('/services/:id', updateServiceAdmin);
router.delete('/services/:id', deleteServiceAdmin);

export default router;

