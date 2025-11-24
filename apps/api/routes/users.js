const express = require('express');
const User = require('../models/User');
const { auth, admin, superAdmin, hasAdminAccess } = require('../middleware/auth');
const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Add to wishlist
router.post('/wishlist/:productId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.wishlist.includes(req.params.productId)) {
      user.wishlist.push(req.params.productId);
      await user.save();
    }
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove from wishlist
router.delete('/wishlist/:productId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.wishlist = user.wishlist.filter(
      id => id.toString() !== req.params.productId
    );
    await user.save();
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get wishlist
router.get('/wishlist', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users (Admin and Super Admin)
router.get('/', auth, admin, async (req, res) => {
  try {
    const { includeArchived = 'false' } = req.query;
    // If includeArchived is true, show only archived users. Otherwise, show only non-archived users.
    const query = includeArchived === 'true' ? { isArchived: true } : { isArchived: { $ne: true } };
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Change password (must be before /:id route to avoid route conflict)
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get addresses (must be before /:id route)
router.get('/addresses', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('addresses');
    res.json(user.addresses || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add address (must be before /:id route)
router.post('/addresses', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.addresses) {
      user.addresses = [];
    }
    
    const newAddress = {
      ...req.body,
      isDefault: req.body.isDefault || false,
    };
    
    // If this is set as default, unset other defaults
    if (newAddress.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }
    
    user.addresses.push(newAddress);
    await user.save();
    
    res.json(user.addresses[user.addresses.length - 1]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update address (must be before /:id route)
router.put('/addresses/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const addressIndex = user.addresses.findIndex(
      addr => addr._id.toString() === req.params.id
    );
    
    if (addressIndex === -1) {
      return res.status(404).json({ message: 'Address not found' });
    }
    
    // If setting as default, unset other defaults
    if (req.body.isDefault) {
      user.addresses.forEach((addr, index) => {
        if (index !== addressIndex) {
          addr.isDefault = false;
        }
      });
    }
    
    user.addresses[addressIndex] = {
      ...user.addresses[addressIndex].toObject(),
      ...req.body,
    };
    
    await user.save();
    res.json(user.addresses[addressIndex]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete address (must be before /:id route)
router.delete('/addresses/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses = user.addresses.filter(
      addr => addr._id.toString() !== req.params.id
    );
    await user.save();
    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get notification preferences (must be before /:id route)
router.get('/notification-preferences', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('notificationPreferences');
    res.json(user.notificationPreferences || {
      emailNotifications: true,
      smsNotifications: false,
      orderUpdates: true,
      promotions: true,
      newsletter: true,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update notification preferences (must be before /:id route)
router.put('/notification-preferences', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.notificationPreferences = {
      ...user.notificationPreferences,
      ...req.body,
    };
    await user.save();
    res.json(user.notificationPreferences);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get payment methods (must be before /:id route)
router.get('/payment-methods', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('paymentMethods');
    res.json(user.paymentMethods || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add payment method (must be before /:id route)
router.post('/payment-methods', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.paymentMethods) {
      user.paymentMethods = [];
    }
    
    const newPaymentMethod = {
      ...req.body,
      isDefault: req.body.isDefault || false,
    };
    
    // If this is set as default, unset other defaults
    if (newPaymentMethod.isDefault) {
      user.paymentMethods.forEach(method => {
        method.isDefault = false;
      });
    }
    
    user.paymentMethods.push(newPaymentMethod);
    await user.save();
    
    res.json(user.paymentMethods[user.paymentMethods.length - 1]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete payment method (must be before /:id route)
router.delete('/payment-methods/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.paymentMethods = user.paymentMethods.filter(
      method => method._id.toString() !== req.params.id
    );
    await user.save();
    res.json({ message: 'Payment method deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update user (Admin and Super Admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Super admin can update anyone, admin can only update non-admin users
    if (req.user.role !== 'super_admin' && hasAdminAccess(targetUser.role)) {
      return res.status(403).json({ 
        message: 'Access denied. You cannot modify administrator accounts.' 
      });
    }

    // Super admin can change roles, admin cannot
    if (req.body.role && req.user.role !== 'super_admin') {
      delete req.body.role; // Remove role from update if not super admin
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    
    // Log user update activity
    await logActivity({
      userId: req.user._id,
      action: 'user.updated',
      entityType: 'user',
      entityId: user._id.toString(),
      description: `${req.user.name} (${req.user.role}) updated user ${user.name} (${user.role})`,
      metadata: {
        updatedUserId: user._id.toString(),
        updatedUserRole: user.role,
        changes: req.body,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update user role (Super Admin only)
router.put('/:id/role', auth, superAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    const validRoles = ['customer', 'staff', 'admin', 'super_admin'];
    
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ 
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}` 
      });
    }

    const oldUser = await User.findById(req.params.id);
    if (!oldUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');
    
    // Log role change activity
    await logActivity({
      userId: req.user._id,
      action: 'user.role_changed',
      entityType: 'user',
      entityId: user._id.toString(),
      description: `${req.user.name} (super_admin) changed ${user.name}'s role from ${oldUser.role} to ${role}`,
      metadata: {
        targetUserId: user._id.toString(),
        oldRole: oldUser.role,
        newRole: role,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json({ message: `User role updated to ${role}`, user });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Archive user (Admin and Super Admin)
router.post('/:id/archive', auth, admin, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Super admin can archive anyone, admin can only archive non-admin users
    if (req.user.role !== 'super_admin' && hasAdminAccess(targetUser.role)) {
      return res.status(403).json({ 
        message: 'Access denied. You cannot archive administrator accounts.' 
      });
    }

    // Prevent archiving yourself
    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot archive your own account' });
    }

    targetUser.isArchived = true;
    targetUser.archivedAt = new Date();
    targetUser.archivedBy = req.user._id;
    await targetUser.save();

    // Log archive activity
    await logActivity({
      userId: req.user._id,
      action: 'user.archived',
      entityType: 'user',
      entityId: targetUser._id.toString(),
      description: `${req.user.name} (${req.user.role}) archived user ${targetUser.name} (${targetUser.role})`,
      metadata: {
        archivedUserId: targetUser._id.toString(),
        archivedUserRole: targetUser.role,
        archivedUserEmail: targetUser.email,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json({ message: 'User archived successfully', user: targetUser });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Unarchive user (Admin and Super Admin)
router.post('/:id/unarchive', auth, admin, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    targetUser.isArchived = false;
    targetUser.archivedAt = null;
    targetUser.archivedBy = null;
    await targetUser.save();

    // Log unarchive activity
    await logActivity({
      userId: req.user._id,
      action: 'user.unarchived',
      entityType: 'user',
      entityId: targetUser._id.toString(),
      description: `${req.user.name} (${req.user.role}) unarchived user ${targetUser.name} (${targetUser.role})`,
      metadata: {
        unarchivedUserId: targetUser._id.toString(),
        unarchivedUserRole: targetUser.role,
        unarchivedUserEmail: targetUser.email,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json({ message: 'User unarchived successfully', user: targetUser });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete user (Super Admin only) - Permanent deletion
router.delete('/:id', auth, superAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    
    // Log user deletion activity
    await logActivity({
      userId: req.user._id,
      action: 'user.deleted',
      entityType: 'user',
      entityId: user._id.toString(),
      description: `${req.user.name} (super_admin) permanently deleted user ${user.name} (${user.role})`,
      metadata: {
        deletedUserId: user._id.toString(),
        deletedUserRole: user.role,
        deletedUserEmail: user.email,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User permanently deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;

