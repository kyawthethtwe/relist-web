"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { X, Box } from "lucide-react"
import { motion } from "framer-motion"

interface ModelUploadProps {
  modelUrl?: string
  onModelChange: (url?: string) => void
}

export default function ModelUpload({ modelUrl, onModelChange }: ModelUploadProps) {
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return

      setUploading(true)
      try {
        const file = acceptedFiles[0]
        // Simulate upload delay
        await new Promise((resolve) => setTimeout(resolve, 2000))
        const url = URL.createObjectURL(file)
        onModelChange(url)
      } catch (error) {
        console.error("Model upload failed:", error)
      } finally {
        setUploading(false)
      }
    },
    [onModelChange],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "model/*": [".glb", ".gltf"],
    },
    multiple: false,
    disabled: uploading,
  })

  const removeModel = () => {
    onModelChange(undefined)
  }

  return (
    <div className="space-y-4">
      {!modelUrl ? (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${isDragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-primary"}
            ${uploading ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-2">
            <Box className="h-8 w-8 text-gray-400" />
            <div>
              <p className="font-medium">{isDragActive ? "Drop 3D model here" : "Upload 3D model (optional)"}</p>
              <p className="text-sm text-gray-500">Supports .glb and .gltf files for AR preview</p>
            </div>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border rounded-lg p-4 bg-gray-50"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Box className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">3D Model Uploaded</p>
                <p className="text-sm text-gray-500">Ready for AR preview</p>
              </div>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={removeModel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {uploading && (
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          <span>Uploading 3D model...</span>
        </div>
      )}
    </div>
  )
}
