const express = require('express')
const { auth, admin } = require('../middleware/auth')
const { uploadSingle, uploadMultiple } = require('../utils/upload')
const { uploadImage, deleteImage } = require('../utils/cloudinary')
const fs = require('fs')
const path = require('path')

const router = express.Router()

// IMPORTANT: Delete route must be defined AFTER other specific routes
// to avoid route conflicts. Wildcard route (*) matches everything.

// Upload profile image (for regular users - only requires auth)
router.post('/profile', auth, (req, res) => {
  uploadSingle(req, res, async (err) => {
    if (err) {
      console.error('Multer error:', err)
      return res.status(400).json({ message: err.message })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    try {
      // Force folder to 'profiles' for security
      const folder = 'profiles'
      // Upload to Cloudinary
      const result = await uploadImage(req.file, folder)
      
      // Delete local file after upload
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
      }

      res.json({
        success: true,
        image: {
          url: result.url,
          public_id: result.public_id,
          width: result.width,
          height: result.height,
        }
      })
    } catch (error) {
      console.error('Upload error:', error)
      // Delete local file on error
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
      }
      res.status(500).json({ 
        message: error.message || 'Failed to upload image',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      })
    }
  })
})

// Upload single image (admin only)
router.post('/single', auth, admin, (req, res) => {
  uploadSingle(req, res, async (err) => {
    if (err) {
      console.error('Multer error:', err)
      return res.status(400).json({ message: err.message })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    try {
      const folder = req.body.folder || 'clothing-shop'
      // Upload to Cloudinary
      const result = await uploadImage(req.file, folder)
      
      // Delete local file after upload
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
      }

      res.json({
        success: true,
        image: {
          url: result.url,
          public_id: result.public_id,
          width: result.width,
          height: result.height,
        }
      })
    } catch (error) {
      console.error('Upload error:', error)
      // Delete local file on error
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
      }
      res.status(500).json({ 
        message: error.message || 'Failed to upload image',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      })
    }
  })
})

// Upload multiple images
router.post('/multiple', auth, admin, (req, res) => {
  uploadMultiple(req, res, async (err) => {
    if (err) {
      console.error('Multer error:', err)
      return res.status(400).json({ message: err.message })
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' })
    }

    try {
      const folder = req.body.folder || 'clothing-shop'
      const uploadPromises = req.files.map(file => uploadImage(file, folder))
      const results = await Promise.all(uploadPromises)

      // Delete local files after upload
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path)
        }
      })

      res.json({
        success: true,
        images: results.map(result => ({
          url: result.url,
          public_id: result.public_id,
          width: result.width,
          height: result.height,
        }))
      })
    } catch (error) {
      console.error('Upload error:', error)
      // Delete local files on error
      if (req.files) {
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path)
          }
        })
      }
      res.status(500).json({ 
        message: error.message || 'Failed to upload images',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      })
    }
  })
})

// Delete multiple images (must be before wildcard delete route)
router.post('/delete-multiple', auth, admin, async (req, res) => {
  try {
    const { publicIds } = req.body
    
    if (!Array.isArray(publicIds) || publicIds.length === 0) {
      return res.status(400).json({ message: 'Public IDs array is required' })
    }
    
    const { deleteImages } = require('../utils/cloudinary')
    const result = await deleteImages(publicIds)
    
    res.json({
      success: true,
      deleted: result.deleted,
      total: result.total,
      message: `Deleted ${result.deleted} of ${result.total} images`
    })
  } catch (error) {
    console.error('Delete multiple images error:', error)
    res.status(500).json({ message: error.message || 'Failed to delete images' })
  }
})

// Delete image (wildcard route - MUST be last to avoid conflicts)
// Handles public_ids with folder paths (e.g., "products/image-id")
router.delete('/*', auth, admin, async (req, res) => {
  try {
    // Get the full path (handles public_ids with folder paths)
    // Express wildcard (*) captures everything after /upload/ as req.params[0]
    const publicId = req.params[0]
    
    if (!publicId) {
      return res.status(400).json({ message: 'Public ID is required' })
    }
    
    // Decode the public_id in case it was URL encoded
    const decodedPublicId = decodeURIComponent(publicId)
    
    const result = await deleteImage(decodedPublicId)
    res.json({ success: true, message: result.message || 'Image deleted' })
  } catch (error) {
    console.error('Delete image error:', error)
    res.status(500).json({ message: error.message || 'Failed to delete image' })
  }
})

module.exports = router

