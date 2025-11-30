'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Edit, Users as UsersIcon, Shield, UserCheck, User, Archive, Trash2, RotateCcw, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton, LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import DataTable, { Column } from '@/components/DataTable'

export default function AdminUsersPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin, user } = useAuthStore()
  const [users, setUsers] = useState<any[]>([])
  const [editingUser, setEditingUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [roleFilter, setRoleFilter] = useState<string>('all') // Filter by role: 'all', 'customer', 'admin', 'staff', 'super_admin'

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/users?includeArchived=${includeArchived}`)
      let fetchedUsers = response.data || []
      
      // Filter by role if not 'all'
      if (roleFilter !== 'all') {
        fetchedUsers = fetchedUsers.filter((user: any) => user.role === roleFilter)
      }
      
      setUsers(fetchedUsers)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived])

  const updateUser = async (userId: string, data: any) => {
    setSaving(true)
    try {
      await api.put(`/users/${userId}`, data)
      toast.success('User updated')
      fetchUsers()
      setEditingUser(null)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update user')
    } finally {
      setSaving(false)
    }
  }

  const handleArchive = async (userId: string, isArchived: boolean) => {
    if (!confirm(`Are you sure you want to ${isArchived ? 'unarchive' : 'archive'} this user?`)) {
      return
    }

    setActionLoading(userId)
    try {
      const endpoint = isArchived ? `/users/${userId}/unarchive` : `/users/${userId}/archive`
      await api.post(endpoint)
      toast.success(`User ${isArchived ? 'unarchived' : 'archived'} successfully`)
      fetchUsers()
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to ${isArchived ? 'unarchive' : 'archive'} user`)
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (userId: string, userName: string) => {
    // SECURITY CHECK: Only Super Admin can delete users
    if (user?.role !== 'super_admin') {
      toast.error('Unauthorized: Only Super Admin can delete users')
      return
    }

    if (!confirm(`⚠️ WARNING: This will permanently delete user "${userName}". This action cannot be undone!\n\nAre you absolutely sure?`)) {
      return
    }

    // Double confirmation for permanent deletion
    if (!confirm(`This is your final warning. User "${userName}" will be permanently deleted. Continue?`)) {
      return
    }

    setActionLoading(userId)
    try {
      // Backend will also verify Super Admin role
      await api.delete(`/users/${userId}`)
      toast.success('User permanently deleted')
      fetchUsers()
    } catch (error: any) {
      if (error.response?.status === 403) {
        toast.error('Unauthorized: Only Super Admin can delete users')
      } else {
        toast.error(error.response?.data?.message || 'Failed to delete user')
      }
    } finally {
      setActionLoading(null)
    }
  }

  // Only Super Admin can delete users - strict check
  const isSuperAdmin = user?.role === 'super_admin'
  const isAdminUser = isAdmin()
  
  // Verify user has proper role
  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    // Additional check: if somehow non-super-admin accesses, they won't see delete button
  }, [isAuthenticated, isAdmin, router])

  const handleExport = () => {
    const csv = [
      ['Name', 'Email', 'Role', 'Joined Date'].join(','),
      ...users.map(user => [
        `"${user.name}"`,
        user.email,
        user.role,
        new Date(user.createdAt).toLocaleDateString()
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `users-${new Date().toISOString()}.csv`
    a.click()
    toast.success('Users exported successfully')
  }

  const userColumns: Column<any>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md">
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <span className="font-medium text-gray-900 dark:text-white">{user.name}</span>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (user) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">{user.email}</span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (user) => {
        const roleConfig: Record<string, { bg: string; text: string; icon: any }> = {
          super_admin: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-800 dark:text-purple-300', icon: Shield },
          admin: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300', icon: UserCheck },
          staff: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300', icon: UserCheck },
          customer: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', icon: User },
        }
        const config = roleConfig[user.role] || roleConfig.customer
        const RoleIcon = config.icon
        
        return (
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
              <RoleIcon size={12} />
              {user.role.replace('_', ' ').toUpperCase()}
            </span>
            {user.isArchived && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                <Archive size={10} />
                ARCHIVED
              </span>
            )}
          </div>
        )
      },
    },
    {
      key: 'createdAt',
      label: 'Joined',
      sortable: true,
      render: (user) => (
        <div>
          <p className="text-sm text-gray-900 dark:text-white">
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(user.createdAt).toLocaleTimeString()}
          </p>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <UsersIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">User Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage user accounts, roles, and permissions</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all cursor-pointer font-semibold"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="staff">Staff</option>
            <option value="admin">Admins</option>
            <option value="super_admin">Super Admins</option>
          </select>
          
          {/* Archive Filter */}
          <button
            onClick={() => setIncludeArchived(!includeArchived)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
              includeArchived
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Filter size={18} />
            {includeArchived ? 'Show Active Users' : 'Show Archived Users'}
          </button>
        </div>
      </div>

      {editingUser && (
        <UserEditForm
          user={editingUser}
          saving={saving}
          onClose={() => setEditingUser(null)}
          onSave={(data: any) => updateUser(editingUser._id, data)}
        />
      )}

      <DataTable
        data={users}
        columns={userColumns}
        searchable={true}
        searchPlaceholder="Search users by name or email..."
        exportable={true}
        onExport={handleExport}
        pagination={true}
        pageSize={10}
        loading={loading}
        emptyMessage="No users found."
        emptyIcon={<UsersIcon className="text-gray-400" size={48} />}
        rowActions={(userRow) => {
          const isCurrentUser = (userRow as any)._id === (user as any)?._id
          const canArchive = isAdminUser && !isCurrentUser && (isSuperAdmin || (userRow.role !== 'super_admin' && userRow.role !== 'admin'))
          
          // STRICT: Only Super Admin can see and use delete button
          // Double-check role to ensure security
          const canDelete = isSuperAdmin && user?.role === 'super_admin' && !isCurrentUser

          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setEditingUser(userRow)}
                className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                title="Edit User"
              >
                <Edit size={18} />
              </button>
              
              {canArchive && (
                <button
                  onClick={() => handleArchive(userRow._id, userRow.isArchived)}
                  disabled={actionLoading === userRow._id}
                  className={`p-2 rounded-lg transition-colors ${
                    userRow.isArchived
                      ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                      : 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                  title={userRow.isArchived ? 'Unarchive User' : 'Archive User'}
                >
                  {userRow.isArchived ? (
                    <RotateCcw size={18} />
                  ) : (
                    <Archive size={18} />
                  )}
                </button>
              )}
              
              {/* DELETE BUTTON - SUPER ADMIN ONLY */}
              {canDelete && isSuperAdmin && user?.role === 'super_admin' && (
                <button
                  onClick={() => {
                    // Additional security check before executing
                    if (user?.role !== 'super_admin') {
                      toast.error('Unauthorized: Only Super Admin can delete users')
                      return
                    }
                    handleDelete(userRow._id, userRow.name)
                  }}
                  disabled={actionLoading === userRow._id || user?.role !== 'super_admin'}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Permanently Delete User (Super Admin Only)"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          )
        }}
      />
    </div>
  )
}

function UserEditForm({ user, onClose, onSave, saving }: any) {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold mb-4">Edit User</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="input"
            >
              <option value="customer">Customer</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex gap-4 justify-end">
            <button type="button" onClick={onClose} className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
              Cancel
            </button>
            <LoadingButton type="submit" isLoading={saving}>
              Save
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  )
}

