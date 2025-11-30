const express = require('express')
const router = express.Router()
const EmailCampaign = require('../models/EmailCampaign')
const { auth, admin } = require('../middleware/auth')
const { body, validationResult } = require('express-validator')
const { logActivity } = require('../utils/activityLogger')

// Get all email campaigns (admin only)
router.get('/', auth, admin, async (req, res) => {
  try {
    const campaigns = await EmailCampaign.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
    
    res.json({ campaigns })
  } catch (error) {
    console.error('Error fetching email campaigns:', error)
    res.status(500).json({ message: 'Error fetching email campaigns' })
  }
})

// Get single email campaign (admin only)
router.get('/:id', auth, admin, async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id)
      .populate('createdBy', 'name email')
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' })
    }
    
    res.json({ campaign })
  } catch (error) {
    console.error('Error fetching email campaign:', error)
    res.status(500).json({ message: 'Error fetching email campaign' })
  }
})

// Create email campaign (admin only)
router.post(
  '/',
  auth,
  admin,
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('subject').notEmpty().withMessage('Subject is required'),
    body('type').isIn(['welcome', 'promotional', 'newsletter', 'abandoned_cart', 'transactional']).withMessage('Invalid campaign type'),
    body('content').notEmpty().withMessage('Content is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const campaign = new EmailCampaign({
        ...req.body,
        createdBy: req.user.id,
      })

      await campaign.save()
      
      await logActivity(req.user.id, 'email_campaign_created', {
        campaignId: campaign._id,
        campaignName: campaign.name,
      })

      res.status(201).json({ campaign })
    } catch (error) {
      console.error('Error creating email campaign:', error)
      res.status(500).json({ message: 'Error creating email campaign' })
    }
  }
)

// Update email campaign (admin only)
router.put(
  '/:id',
  auth,
  admin,
  async (req, res) => {
    try {
      const campaign = await EmailCampaign.findById(req.params.id)
      
      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found' })
      }

      Object.assign(campaign, req.body)
      await campaign.save()
      
      await logActivity(req.user.id, 'email_campaign_updated', {
        campaignId: campaign._id,
        campaignName: campaign.name,
      })

      res.json({ campaign })
    } catch (error) {
      console.error('Error updating email campaign:', error)
      res.status(500).json({ message: 'Error updating email campaign' })
    }
  }
)

// Delete email campaign (admin only)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id)
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' })
    }

    await campaign.deleteOne()
    
    await logActivity(req.user.id, 'email_campaign_deleted', {
      campaignId: campaign._id,
      campaignName: campaign.name,
    })

    res.json({ message: 'Campaign deleted successfully' })
  } catch (error) {
    console.error('Error deleting email campaign:', error)
    res.status(500).json({ message: 'Error deleting email campaign' })
  }
})

// Send email campaign (admin only)
router.post('/:id/send', auth, admin, async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id)
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' })
    }

    // TODO: Implement actual email sending logic
    // This would integrate with email service provider (SendGrid, Mailchimp, etc.)
    
    campaign.status = 'active'
    await campaign.save()
    
    await logActivity(req.user.id, 'email_campaign_sent', {
      campaignId: campaign._id,
      campaignName: campaign.name,
    })

    res.json({ message: 'Campaign sent successfully', campaign })
  } catch (error) {
    console.error('Error sending email campaign:', error)
    res.status(500).json({ message: 'Error sending email campaign' })
  }
})

module.exports = router

