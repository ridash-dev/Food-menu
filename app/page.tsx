"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Trash2, Edit2, Plus } from "lucide-react"

interface MenuItem {
  _id: string
  name: string
  description: string
  price: number
}

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/menu")
      const data = await response.json()
      setItems(data)
    } catch (error) {
      console.error("Error fetching items:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !description || !price) return alert("Please fill in all fields")

    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `/api/menu/${editingId}` : "/api/menu"
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, price: Number.parseFloat(price) }),
      })
      if (response.ok) {
        setName("")
        setDescription("")
        setPrice("")
        setEditingId(null)
        fetchItems()
      }
    } catch (error) {
      console.error("Error saving item:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    try {
      const response = await fetch(`/api/menu/${id}`, { method: "DELETE" })
      if (response.ok) fetchItems()
    } catch (error) {
      console.error("Error deleting item:", error)
    }
  }

  const handleEdit = (item: MenuItem) => {
    setName(item.name)
    setDescription(item.description)
    setPrice(item.price.toString())
    setEditingId(item._id)
  }

  const handleCancel = () => {
    setName("")
    setDescription("")
    setPrice("")
    setEditingId(null)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-rose-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-extrabold mb-10 text-center bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          🍴 Menu Manager
        </h1>

        {/* Add/Edit Form */}
        <Card className="p-6 mb-10 shadow-lg border-none bg-white/70 backdrop-blur-md">
          <h2 className="text-2xl font-semibold mb-4 text-orange-700">
            {editingId ? "Edit Menu Item" : "Add a New Dish"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Dish Name</label>
              <Input
                type="text"
                placeholder="e.g., Margherita Pizza"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-orange-300 focus:ring-orange-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Description</label>
              <Input
                type="text"
                placeholder="e.g., Fresh tomato and mozzarella"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border-orange-300 focus:ring-orange-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Price ($)</label>
              <Input
                type="number"
                step="0.01"
                placeholder="e.g., 12.99"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="border-orange-300 focus:ring-orange-400"
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
              >
                <Plus size={18} />
                {editingId ? "Update Dish" : "Add Dish"}
              </Button>
              {editingId && (
                <Button variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>

        {/* Menu Items List */}
        <div>
          <h2 className="text-3xl font-bold mb-5 text-orange-700">Menu Items</h2>
          {loading ? (
            <p className="text-gray-600">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-gray-600 italic">No dishes yet — add your first one!</p>
          ) : (
            <div className="grid gap-4">
              {items.map((item) => (
                <Card
                  key={item._id}
                  className="p-5 flex justify-between items-start shadow-md hover:shadow-xl transition-shadow border-l-4 border-orange-400 bg-white/80 backdrop-blur-sm"
                >
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-800">{item.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{item.description}</p>
                    <p className="text-lg font-bold text-orange-600 mt-2">${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(item)}
                      className="flex items-center gap-1 border-orange-300 text-orange-600 hover:bg-orange-100"
                    >
                      <Edit2 size={16} />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(item._id)}
                      className="flex items-center gap-1"
                    >
                      <Trash2 size={16} />
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
