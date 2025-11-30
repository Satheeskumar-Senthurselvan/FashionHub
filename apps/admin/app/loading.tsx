import { LoadingSpinner } from '@clothing-shop/ui'

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner fullScreen={false} text="Loading page..." />
    </div>
  )
}

