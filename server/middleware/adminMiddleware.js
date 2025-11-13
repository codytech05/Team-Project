import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Middleware to protect admin routes
export const protectAdmin = async (req, res, next) => {
    try {
        // Get token from header
        let token = req.headers.authorization;

        if (!token || !token.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        // Remove Bearer from string
        token = token.split(' ')[1];

        try {
            // Decode token to get user ID
            const decoded = jwt.decode(token);
            
            if (!decoded || !decoded.sub) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid token'
                });
            }

            // Get user from database
            const userId = decoded.sub;
            const user = await User.findById(userId);
            
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (!user.isAdmin) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. Admin privileges required.'
                });
            }

            // Add user info to request object
            req.auth = { userId };
            req.admin = user;
            next();
        } catch (error) {
            console.error('Token verification error:', error);
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
    } catch (error) {
        console.error('Admin middleware error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error in admin middleware'
        });
    }
};

