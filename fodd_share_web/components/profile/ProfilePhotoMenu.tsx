"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type ProfilePhotoMenuProps = {
  isOpen: boolean
  onClose: () => void
  onUpload: (file: File) => void
  onView: () => void
  onRemove?: () => void
}

export default function ProfilePhotoMenu({ isOpen, onClose, onUpload, onView, onRemove }: ProfilePhotoMenuProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 modal-backdrop" onClick={onClose} />

      {/* Content */}
      <Card className="relative z-10 w-full sm:max-w-sm p-4 modal-content rounded-t-2xl sm:rounded-xl shadow-xl">
        <div className="grid gap-3">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onUpload(file)
              }}
            />
            <Button type="button" variant="outline" className="w-full">Upload new photo</Button>
          </label>
          <Button onClick={onView} variant="ghost" className="w-full">View current photo</Button>
          {onRemove && (
            <Button onClick={onRemove} variant="destructive" className="w-full">Remove photo</Button>
          )}
          <Button onClick={onClose} variant="secondary" className="w-full">Close</Button>
        </div>
      </Card>
    </div>
  )
}


