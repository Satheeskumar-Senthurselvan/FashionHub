'use client'

import { useState } from 'react'
import { api, useAuthStore } from '@clothing-shop/utils'
import { Upload, X, Loader2 } from 'lucide-react'
import Image from 'next/image'
import toast from 'react-hot-toast'

interface ImageUploadProps {
  images: Array<{ url: string; alt?: string; public_id?: string }>
  onChange: (images: Array<{ url: string; alt?: string; public_id?: string }>) => void
  multiple?: boolean
  folder?: string
  maxImages?: number
}

export default function ImageUpload({ 
  images, 
  onChange, 
  multiple = true, 
  folder = 'clothing-shop',
  maxImages = 10 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // For single image mode, replace existing image if one exists
    if (!multiple && maxImages === 1 && images.length > 0) {
      // Remove the old image first
      const oldImage = images[0]
      if (oldImage.public_id) {
        try {
          const encodedPublicId = encodeURIComponent(oldImage.public_id)
          await api.delete(`/upload/${encodedPublicId}`)
        } catch (error) {
          // Continue even if deletion fails
          console.error('Error deleting old image:', error)
        }
      }
    }

    // Check if adding these files would exceed maxImages
    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`)
      return
    }

    // Check authentication
    const authStore = useAuthStore.getState()
    if (!authStore.isAuthenticated()) {
      toast.error('Please log in to upload images')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      
      if (multiple) {
        Array.from(files).forEach(file => {
          formData.append('images', file)
        })
        formData.append('folder', folder)
        
        const response = await api.post('/upload/multiple', formData)

        const newImages = response.data.images.map((img: any) => ({
          url: img.url,
          alt: '',
          public_id: img.public_id,
        }))

        onChange([...images, ...newImages])
        toast.success(`${newImages.length} image(s) uploaded`)
      } else {
        formData.append('image', files[0])
        formData.append('folder', folder)
        
        const response = await api.post('/upload/single', formData)

        const newImage = {
          url: response.data.image.url,
          alt: '',
          public_id: response.data.image.public_id,
        }

        onChange([newImage])
        toast.success('Image uploaded')
      }
    } catch (error: any) {
      console.error('Upload error:', error)
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.')
      } else if (error.response?.status === 403) {
        toast.error('Access denied. Admin privileges required.')
      } else {
        toast.error(error.response?.data?.message || 'Failed to upload image')
      }
    } finally {
      setUploading(false)
      // Reset input
      e.target.value = ''
    }
  }

  const removeImage = async (index: number) => {
    const imageToRemove = images[index]
    
    // Remove from local state first (optimistic update)
    const newImages = images.filter((_, i) => i !== index)
    onChange(newImages)
    
    // If image has a public_id, delete it from Cloudinary
    if (imageToRemove.public_id) {
      try {
        // Encode the public_id to handle folder paths (e.g., "products/image-id")
        const encodedPublicId = encodeURIComponent(imageToRemove.public_id)
        await api.delete(`/upload/${encodedPublicId}`)
        // Success is silent - image already removed from UI
      } catch (error: any) {
        console.error('Error deleting image from Cloudinary:', error)
        // Show warning but don't restore image to UI
        toast.error('Image removed from list, but failed to delete from Cloudinary. It will be cleaned up on save.')
      }
    } else if (imageToRemove.url && imageToRemove.url.includes('cloudinary.com')) {
      // Try to extract public_id from URL and delete
      try {
        // Extract public_id from Cloudinary URL
        const urlParts = imageToRemove.url.split('/')
        const uploadIndex = urlParts.findIndex(part => part === 'upload')
        if (uploadIndex !== -1) {
          const afterUpload = urlParts.slice(uploadIndex + 1).join('/')
          const withoutFormat = afterUpload.split('.')[0]
          const publicId = withoutFormat.replace(/^v\d+\//, '')
          
          if (publicId) {
            // Encode the public_id to handle folder paths
            const encodedPublicId = encodeURIComponent(publicId)
            await api.delete(`/upload/${encodedPublicId}`)
          }
        }
      } catch (error: any) {
        console.error('Error deleting image from Cloudinary URL:', error)
        toast.error('Image removed from list, but failed to delete from Cloudinary. It will be cleaned up on save.')
      }
    }
  }

  const updateAltText = (index: number, alt: string) => {
    const newImages = [...images]
    newImages[index] = { ...newImages[index], alt }
    onChange(newImages)
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">
          Images {multiple && `(${images.length}/${maxImages})`}
        </label>
        
        <div className="flex flex-wrap gap-4 mb-4">
          {images.map((img, index) => (
            <div key={index} className="relative group">
              <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                <Image
                  src={img.url}
                  alt={img.alt || `Image ${index + 1}`}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={16} />
                </button>
              </div>
              <input
                type="text"
                placeholder="Alt text"
                value={img.alt || ''}
                onChange={(e) => updateAltText(index, e.target.value)}
                className="mt-1 w-32 text-xs input"
              />
            </div>
          ))}
        </div>

        {(images.length < maxImages || (!multiple && maxImages === 1)) && (
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              {uploading ? (
                <Loader2 className="w-8 h-8 text-gray-400 animate-spin mb-2" />
              ) : (
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
              )}
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                {uploading 
                  ? 'Uploading...' 
                  : !multiple && maxImages === 1 && images.length > 0
                    ? 'Click to replace image'
                    : multiple 
                      ? 'Click to upload images' 
                      : 'Click to upload image'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                PNG, JPG, GIF, WEBP (MAX. 5MB)
              </p>
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              multiple={multiple}
              onChange={handleFileSelect}
              disabled={uploading}
            />
          </label>
        )}
      </div>
    </div>
  )
}

