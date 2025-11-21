// Quick test to check token format
if (typeof window !== 'undefined') {
  const token = localStorage.getItem('token')
  console.log('Token exists:', !!token)
  console.log('Token length:', token?.length)
  console.log('Token preview:', token?.substring(0, 20) + '...')
}
