// Sirf admin role wale user ko aage jaane deta hai (verifyToken ke baad lagana)
module.exports = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }
  next();
};
