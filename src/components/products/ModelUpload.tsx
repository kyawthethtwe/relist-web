"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { X, Box } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { uploadProductModel } from "@/services/api/product";

interface ModelUploadProps {
  modelUrl?: string;
  onModelChange: (url?: string) => void;
}

export default function ModelUpload({ modelUrl, onModelChange }: ModelUploadProps) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      setUploading(true);
      try {
        const { url } = await uploadProductModel(acceptedFiles[0]);
        onModelChange(url);
        toast.success("3D model uploaded");
      } catch (error) {
        console.error("Model upload failed:", error);
        toast.error("Failed to upload 3D model. Please try again.");
      } finally {
        setUploading(false);
      }
    },
    [onModelChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "model/*": [".glb", ".gltf"],
    },
    multiple: false,
    disabled: uploading,
  });

  const removeModel = () => {
    onModelChange(undefined);
  };

  return (
    <div className="space-y-4">
      {!modelUrl ? (
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${isDragActive ? "border-sky-400 bg-sky-50" : "border-slate-300 bg-slate-50/70 hover:border-sky-300 hover:bg-sky-50/40"} ${uploading ? "cursor-not-allowed opacity-60" : ""} `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
              <Box className="h-6 w-6 text-sky-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">
                {isDragActive ? "Drop 3D model here" : "Upload 3D model (optional)"}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Supports `.glb` and `.gltf` files for AR preview.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <Box className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">3D model uploaded</p>
                <p className="text-sm text-slate-600">Ready for AR preview</p>
              </div>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={removeModel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {uploading && (
        <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600" />
          <span>Uploading 3D model...</span>
        </div>
      )}
    </div>
  );
}
