"use client"

import { useState, useEffect, useCallback } from "react"
import ProtectedLayout from "@/app/components/ProtectedLayout"

interface User {
  id: string
  name: string | null
  email: string
  role: "ADMIN" | "COACH" | "ATHLETE"
  blocked: boolean
  gym: {
    id: string
    name: string
  }
  _count: {
    results: number
  }
}

interface Gym {
  id: string
  name: string
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<"users" | "gyms">("users")
  const [users, setUsers] = useState<User[]>([])
  const [gyms, setGyms] = useState<Gym[]>([])
  const [selectedGym, setSelectedGym] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [showGymModal, setShowGymModal] = useState(false)
  const [gymFormData, setGymFormData] = useState({ name: "" })
  const [editingGym, setEditingGym] = useState<Gym | null>(null)

  const fetchUsers = useCallback(async () => {
    try {
      const url = selectedGym
        ? `/api/admin/users?gymId=${selectedGym}`
        : "/api/admin/users"
      const response = await fetch(url)
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      console.error("Failed to fetch users:", error)
    } finally {
      setLoading(false)
    }
  }, [selectedGym])

  useEffect(() => {
    fetchGyms()
    fetchUsers()
  }, [fetchUsers])

  useEffect(() => {
    fetchUsers()
  }, [selectedGym, fetchUsers])

  const fetchGyms = async () => {
    try {
      const response = await fetch("/api/gyms")
      const data = await response.json()
      setGyms(data)
    } catch (error) {
      console.error("Failed to fetch gyms:", error)
    }
  }

  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      })

      if (response.ok) {
        await fetchUsers()
      }
    } catch (error) {
      console.error("Failed to update user role:", error)
    }
  }

  const toggleUserBlocked = async (userId: string, currentBlocked: boolean) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocked: !currentBlocked }),
      })

      if (response.ok) {
        await fetchUsers()
      }
    } catch (error) {
      console.error("Failed to toggle user blocked status:", error)
    }
  }

  const handleGymSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingGym ? `/api/gyms/${editingGym.id}` : "/api/gyms"
      const method = editingGym ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gymFormData),
      })

      if (response.ok) {
        await fetchGyms()
        setShowGymModal(false)
        setGymFormData({ name: "" })
        setEditingGym(null)
      }
    } catch (error) {
      console.error("Failed to save gym:", error)
    }
  }

  const handleEditGym = (gym: Gym) => {
    setEditingGym(gym)
    setGymFormData({ name: gym.name })
    setShowGymModal(true)
  }

  const handleDeleteGym = async (gymId: string) => {
    if (!confirm("Are you sure? This will delete all users and data for this gym!")) return

    try {
      const response = await fetch(`/api/gyms/${gymId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchGyms()
        if (selectedGym === gymId) {
          setSelectedGym("")
        }
      }
    } catch (error) {
      console.error("Failed to delete gym:", error)
    }
  }

  return (
    <ProtectedLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Admin Panel</h1>

        <div className="mb-6">
          <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("users")}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                  activeTab === "users"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                Users
              </button>
              <button
                onClick={() => setActiveTab("gyms")}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                  activeTab === "gyms"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                Gyms
              </button>
            </nav>
          </div>
        </div>

        {activeTab === "users" && (
          <div>
            <div className="mb-6">
              <label htmlFor="gymFilter" className="block text-sm font-medium text-slate-700 mb-2">
                Filter by Gym
              </label>
              <select
                id="gymFilter"
                value={selectedGym}
                onChange={(e) => setSelectedGym(e.target.value)}
                className="w-64 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Gyms</option>
                {gyms.map((gym) => (
                  <option key={gym.id} value={gym.id}>
                    {gym.name}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="text-center py-12">Loading users...</div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Gym
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Results
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-900">{user.name || "Unnamed"}</div>
                          <div className="text-sm text-slate-500">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-900">{user.gym.name}</td>
                        <td className="px-6 py-4">
                          <select
                            value={user.role}
                            onChange={(e) => updateUserRole(user.id, e.target.value)}
                            className="text-sm border border-slate-300 rounded px-2 py-1"
                          >
                            <option value="ATHLETE">Athlete</option>
                            <option value="COACH">Coach</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">{user._count.results}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded ${
                              user.blocked ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                            }`}
                          >
                            {user.blocked ? "Blocked" : "Active"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-sm">
                          <button
                            onClick={() => toggleUserBlocked(user.id, user.blocked)}
                            className={`font-medium ${
                              user.blocked ? "text-green-600 hover:text-green-900" : "text-red-600 hover:text-red-900"
                            }`}
                          >
                            {user.blocked ? "Unblock" : "Block"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "gyms" && (
          <div>
            <div className="mb-6 flex justify-end">
              <button
                onClick={() => setShowGymModal(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Add Gym
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gyms.map((gym) => (
                <div key={gym.id} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">{gym.name}</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditGym(gym)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteGym(gym.id)}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {showGymModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                  <h2 className="text-2xl font-bold mb-4">
                    {editingGym ? "Edit Gym" : "Add Gym"}
                  </h2>

                  <form onSubmit={handleGymSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="gymName" className="block text-sm font-medium text-slate-700 mb-2">
                        Gym Name *
                      </label>
                      <input
                        id="gymName"
                        type="text"
                        value={gymFormData.name}
                        onChange={(e) => setGymFormData({ name: e.target.value })}
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., CrossFit Central"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                      >
                        {editingGym ? "Update" : "Create"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowGymModal(false)
                          setEditingGym(null)
                          setGymFormData({ name: "" })
                        }}
                        className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg font-semibold hover:bg-slate-300 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ProtectedLayout>
  )
}
