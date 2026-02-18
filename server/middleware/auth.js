const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access token required' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: 'Admin access required' });
    }
  });
};

const verifyFreelancer = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role === 'freelancer') {
      next();
    } else {
      res.status(403).json({ message: 'Freelancer access required' });
    }
  });
};

module.exports = { verifyToken, verifyAdmin, verifyFreelancer };
