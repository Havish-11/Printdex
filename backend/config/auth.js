const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "not authenticated" });

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    // tokens issued before roles existed must log in again
    if (!decoded.role) return res.status(401).json({ message: "please log in again" });
    req.userId = decoded.id;
    req.role = decoded.role;
    next();
  } catch (err) {
    console.error("auth errors", err);
    return res.status(401).json({ message: "invalid or expired token" });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.role)) {
    return res.status(403).json({ message: "not allowed for this account type" });
  }
  next();
};

module.exports = { auth, requireRole };