const cloudinary = require('cloudinary').v2
const dotenv = require('dotenv')
const path = require('path')

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') })

// Configure Cloudinary (will use defaults if not set, but will fail on upload)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
})

const uploadImage = async (file, folder = 'clothing-shop') => {
  try {
    // Check if Cloudinary is configured
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      throw new Error('Cloudinary is not configured. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your .env file.')
    }

    // Check if file exists
    if (!file || !file.path) {
      throw new Error('Invalid file object')
    }

    const result = await cloudinary.uploader.upload(file.path, {
      folder: folder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    })
    return {
      url: result.secure_url,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
    }
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    throw new Error(error.message || 'Failed to upload image to Cloudinary')
  }
}

/**
 * Extract public_id from Cloudinary URL
 */
const extractPublicId = (url) => {
  if (!url || typeof url !== 'string') {
    return null
  }
  
  // Check if it's a Cloudinary URL
  if (!url.includes('cloudinary.com')) {
    return null
  }
  
  try {
    // Extract public_id from URL
    // Format: https://res.cloudinary.com/{cloud_name}/{resource_type}/upload/{version}/{public_id}.{format}
    const urlParts = url.split('/')
    const uploadIndex = urlParts.findIndex(part => part === 'upload')
    
    if (uploadIndex === -1) {
      return null
    }
    
    // Get the part after 'upload' which contains version/public_id.format
    const afterUpload = urlParts.slice(uploadIndex + 1).join('/')
    const withoutFormat = afterUpload.split('.')[0]
    
    // Remove version prefix if present (format: v1234567890/public_id)
    const publicId = withoutFormat.replace(/^v\d+\//, '')
    
    return publicId || null
  } catch (error) {
    console.error('Error extracting public_id from URL:', error)
    return null
  }
}

const deleteImage = async (publicId) => {
  try {
    if (!publicId) {
      throw new Error('Public ID is required')
    }
    
    // If publicId is a URL, extract the actual public_id
    const actualPublicId = publicId.includes('cloudinary.com') 
      ? extractPublicId(publicId) 
      : publicId
    
    if (!actualPublicId) {
      throw new Error('Could not extract public_id from URL')
    }
    
    const result = await cloudinary.uploader.destroy(actualPublicId)
    
    if (result.result === 'ok' || result.result === 'not found') {
      return { success: true, message: 'Image deleted successfully' }
    } else {
      throw new Error(`Failed to delete image: ${result.result}`)
    }
  } catch (error) {
    console.error('Cloudinary delete error:', error)
    throw error
  }
}

// Delete multiple images
const deleteImages = async (publicIds) => {
  try {
    if (!Array.isArray(publicIds) || publicIds.length === 0) {
      return { success: true, deleted: 0 }
    }
    
    const deletePromises = publicIds.map(publicId => 
      cloudinary.uploader.destroy(publicId).catch(err => {
        console.error(`Error deleting ${publicId}:`, err)
        return { result: 'error', publicId }
      })
    )
    
    const results = await Promise.all(deletePromises)
    const deleted = results.filter(r => r.result === 'ok' || r.result === 'not found').length
    
    return { success: true, deleted, total: publicIds.length }
  } catch (error) {
    console.error('Cloudinary batch delete error:', error)
    throw error
  }
}

module.exports = { uploadImage, deleteImage, deleteImages, extractPublicId, cloudinary }

