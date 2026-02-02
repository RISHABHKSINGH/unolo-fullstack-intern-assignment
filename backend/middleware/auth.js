const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {

            //! Error fixing (status code)
            //return res.status(403).json({ success: false, message: 'Invalid or expired token' });
            return res.status(401).json({success:false,message:"Invalid or expired token"})
            
        }
        req.user = user;
        next();
    });
};

const requireManager = (req, res, next) => {
    //? change from (req.user.role!==manager to this)
    if (!req.user|| req.user.role !== 'manager') {
        return res.status(403).json({ success: false, message: 'Manager access required' });
    }
    next();
};

module.exports = { authenticateToken, requireManager };
