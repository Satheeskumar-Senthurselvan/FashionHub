const express = require('express');
const Order = require('../models/Order');
const { auth, admin } = require('../middleware/auth');
const mongoose = require('mongoose');
const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');

const router = express.Router();

// Get all orders (Admin) - Must be before /:id route
router.get('/', auth, admin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('items.product')
      .populate('user', 'name email')
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user orders - Must be before /:id route
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product')
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID format' });
    }

    const order = await Order.findById(req.params.id)
      .populate('items.product')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user owns the order or is admin
    const userId = typeof order.user === 'object' ? order.user._id.toString() : order.user.toString();
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ message: error.message });
  }
});

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const order = new Order({
      ...req.body,
      user: req.user.id,
    });
    await order.save();
    
    // Log activity
    await logActivity({
      userId: req.user.id,
      action: 'order.created',
      entityType: 'order',
      entityId: order._id.toString(),
      description: `${req.user.name} created order #${order.orderNumber}`,
      metadata: { orderId: order._id, orderNumber: order.orderNumber, total: order.total },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update order (Admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const oldOrder = await Order.findById(req.params.id);
    if (!oldOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    // Log activity - especially for status changes
    const statusChanged = req.body.orderStatus && req.body.orderStatus !== oldOrder.orderStatus;
    await logActivity({
      userId: req.user.id,
      action: statusChanged ? 'order.status_changed' : 'order.updated',
      entityType: 'order',
      entityId: order._id.toString(),
      description: statusChanged
        ? `${req.user.name} changed order #${order.orderNumber} status from ${oldOrder.orderStatus} to ${order.orderStatus}`
        : `${req.user.name} updated order #${order.orderNumber}`,
      metadata: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        oldStatus: oldOrder.orderStatus,
        newStatus: order.orderStatus,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;

