// Authentication middleware - DISABLED (no login required)
const authenticate = (req, res, next) => {
  // Set default user for compatibility
  req.user = { userId: 1, role: 'admin' };
  next();
};

const requireAdmin = (req, res, next) => {
  // Allow all access
  next();
};

module.exports = { authenticate, requireAdmin };
