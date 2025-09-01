"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type ProfileEditModalProps = {
  isOpen: boolean
  onClose: () => void
  initial: { name?: string; phone?: string; address?: string }
  onSave: (values: { name?: string; phone?: string; address?: string }) => Promise<void> | void
}

export default function ProfileEditModal({ isOpen, onClose, initial, onSave }: ProfileEditModalProps) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)

  if (!isOpen) return null

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave(form)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 modal-backdrop" onClick={onClose} />
      {/* Content */}
      <Card className={cn(
        "relative z-10 w-full max-w-md p-6 modal-content rounded-xl shadow-xl",
        "mx-4"
      )}>
        <h3 className="text-lg font-semibold mb-4 text-foreground">Edit Profile</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">Full Name</label>
            <Input name="name" value={form.name || ""} onChange={handleChange} placeholder="John Doe" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Phone</label>
            <Input name="phone" value={form.phone || ""} onChange={handleChange} placeholder="+1 555 555 5555" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Address</label>
            <Input name="address" value={form.address || ""} onChange={handleChange} placeholder="123 Main St, City" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}


