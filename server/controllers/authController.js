const bcrypt = require('bcryptjs');
const db = require('../models');

const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { sendVerificationPendingEmail } = require('../utils/email');

const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, companyName, companyNameAr, industry, businessAddress, contactPhone } = req.body;

    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await db.User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
      status: 'pending',
    });

    await db.BusinessProfile.create({
      userId: user.id,
      companyName,
      companyNameAr: companyNameAr || null,
      industry,
      businessAddress,
      contactPhone,
      verificationStatus: 'pending',
    });

    // Notify all admins
    const admins = await db.User.findAll({ where: { role: 'admin' } });
    for (const admin of admins) {
      await db.Notification.create({
        userId: admin.id,
        type: 'verification_pending',
        title: 'New Business Verification',
        message: `${companyName} (${role}) has registered and is pending verification.`,
      });
    }

    await sendVerificationPendingEmail(email, companyName);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Pending admin verification.',
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await db.User.findOne({
      where: { email },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.status === 'pending') {
      return res.status(403).json({ success: false, message: 'Account pending verification' });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({ success: false, message: 'Account has been rejected' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account has been suspended' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await user.update({ refreshToken });

    // Audit log - fire and forget
    db.AuditLog.create({
      userId: user.id,
      action: 'login',
      entity: 'user',
      entityId: user.id,
      details: { email: user.email, role: user.role },
      ipAddress: req.ip || req.connection.remoteAddress,
    }).catch(() => {});

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          language: user.language,
          businessProfile: user.businessProfile,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(token);
    const user = await db.User.findByPk(decoded.id);

    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user);

    res.json({ success: true, data: { accessToken } });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};

const logout = async (req, res, next) => {
  try {
    await db.User.update({ refreshToken: null }, { where: { id: req.user.id } });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, refreshToken, logout };
