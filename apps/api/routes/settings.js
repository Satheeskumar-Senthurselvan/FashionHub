const express = require('express')
const Settings = require('../models/Settings')
const { auth, admin } = require('../middleware/auth')
const { logActivity } = require('../utils/activityLogger')

const router = express.Router()

// Get all settings (admin only)
router.get('/', auth, admin, async (req, res) => {
  try {
    const { category } = req.query
    const query = category ? { category } : {}
    const settings = await Settings.find(query).sort({ category: 1, key: 1 })
    
    // Convert to key-value object
    const settingsObj = {}
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value
    })
    
    res.json({ settings: settingsObj })
  } catch (error) {
    console.error('Error fetching settings:', error)
    res.status(500).json({ message: 'Error fetching settings' })
  }
})

// Get public settings (client-side)
// Helper function to check if MongoDB is connected
function isMongoConnected() {
  const mongoose = require('mongoose')
  return mongoose.connection.readyState === 1 // 1 = connected
}

router.get('/public', async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(503).json({ 
        message: 'Database connection not available',
        settings: {} 
      })
    }
    
    const publicKeys = [
      'gaTrackingId',
      'siteName',
      'siteDescription',
      'contactEmail',
      'contactPhone',
      'socialMedia',
      'paymentMethods',
      'shippingInfo',
    ]
    
    const settings = await Settings.find({ key: { $in: publicKeys } })
    const settingsObj = {}
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value
    })
    
    res.json({ settings: settingsObj })
  } catch (error) {
    console.error('Error fetching public settings:', error)
    res.status(500).json({ message: 'Error fetching public settings' })
  }
})

// Get setting by key
router.get('/:key', async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: req.params.key })
    if (!setting) {
      return res.status(404).json({ message: 'Setting not found' })
    }
    res.json({ setting })
  } catch (error) {
    console.error('Error fetching setting:', error)
    res.status(500).json({ message: 'Error fetching setting' })
  }
})

// Create or update setting (admin only)
router.post('/:key', auth, admin, async (req, res) => {
  try {
    const { value, category, description } = req.body
    
    const setting = await Settings.findOneAndUpdate(
      { key: req.params.key },
      {
        key: req.params.key,
        value,
        category: category || 'general',
        description,
        updatedBy: req.user.id,
      },
      { upsert: true, new: true, runValidators: true }
    )
    
    await logActivity({
      userId: req.user.id,
      action: 'settings.updated',
      entityType: 'settings',
      description: `Updated setting: ${req.params.key}`,
      metadata: { key: req.params.key, value },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ setting })
  } catch (error) {
    console.error('Error saving setting:', error)
    res.status(400).json({ message: error.message })
  }
})

// Bulk update settings (admin only)
router.post('/bulk', auth, admin, async (req, res) => {
  try {
    const { settings } = req.body
    
    const updates = Object.entries(settings).map(([key, value]) => ({
      updateOne: {
        filter: { key },
        update: {
          $set: {
            key,
            value,
            updatedBy: req.user.id,
          },
        },
        upsert: true,
      },
    }))
    
    await Settings.bulkWrite(updates)
    
    await logActivity({
      userId: req.user.id,
      action: 'settings.bulk_updated',
      entityType: 'settings',
      description: 'Bulk updated settings',
      metadata: { keys: Object.keys(settings) },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ message: 'Settings updated successfully' })
  } catch (error) {
    console.error('Error bulk updating settings:', error)
    res.status(400).json({ message: error.message })
  }
})

// Delete setting (admin only)
router.delete('/:key', auth, admin, async (req, res) => {
  try {
    const setting = await Settings.findOneAndDelete({ key: req.params.key })
    if (!setting) {
      return res.status(404).json({ message: 'Setting not found' })
    }
    
    await logActivity({
      userId: req.user.id,
      action: 'settings.deleted',
      entityType: 'settings',
      description: `Deleted setting: ${req.params.key}`,
      metadata: { key: req.params.key },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ message: 'Setting deleted successfully' })
  } catch (error) {
    console.error('Error deleting setting:', error)
    res.status(500).json({ message: 'Error deleting setting' })
  }
})

module.exports = router

