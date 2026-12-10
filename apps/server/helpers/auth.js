import jwt from 'jsonwebtoken';

export const generateToken = (user) => {
  const roleId = user.role_id && typeof user.role_id === 'object'
    ? user.role_id._id
    : user.role_id;
  const payload = { user_id: user._id, role_id: roleId };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

export const expirationTime = () => {
  // returns seconds until expiry
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  // parse, simplified
  return 60 * 60 * 24 * 7; // default 7 days
};