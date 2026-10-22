"use client";

import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { Upload, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

interface ExistingImage {
  id: string;
  url: string;
}

interface ImageUploadProps {
  /** Previews of new files, in the same order as the files */
  images: string[];
  onImagesChange: (images: string[]) => void;
  onFilesChange?: (files: File[]) => void;
  /** Photos the listing already has (edit mode); shown before new ones */
  existingImages?: ExistingImage[];
  onRemoveExisting?: (id: string) => void;
  maxImages?: number;
}

export default function ImageUpload({
  images,
  onImagesChange,
  onFilesChange,
  existingImages = [],
  onRemoveExisting,
  maxImages = 10,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const totalImages = existingImages.length + images.length;

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (totalImages + acceptedFiles.length > maxImages) {
        alert(`You can only upload up to ${maxImages} images`);
        return;
      }

      setUploading(true);
      try {
        const newImages = acceptedFiles.map((file) => URL.createObjectURL(file));

        // Update preview images
        onImagesChange([...images, ...newImages]);

        // Update actual file objects
        const allFiles = [...imageFiles, ...acceptedFiles];
        setImageFiles(allFiles);
        onFilesChange?.(allFiles);
      } catch (error) {
        console.error("Upload failed:", error);
      } finally {
        setUploading(false);
      }
    },
    [images, onImagesChange, onFilesChange, imageFiles, maxImages, totalImages]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    multiple: true,
    disabled: uploading || totalImages >= maxImages,
  });

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newFiles = imageFiles.filter((_, i) => i !== index);

    onImagesChange(newImages);
    setImageFiles(newFiles);
    onFilesChange?.(newFiles);
  };

  // Kept photos first, then new ones; the first tile is the main photo
  const tiles = [
    ...existingImages.map((image) => ({
      key: image.id,
      src: image.url,
      remove: () => onRemoveExisting?.(image.id),
    })),
    ...images.map((image, index) => ({
      key: image,
      src: image,
      remove: () => removeImage(index),
    })),
  ];

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${isDragActive ? "border-lime-deep bg-lime/15" : "border-line hover:border-lime-deep"} ${uploading || totalImages >= maxImages ? "cursor-not-allowed opacity-50" : ""} `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-2">
          <Upload className="h-10 w-10 text-ink/45" />
          <div>
            <p className="text-lg font-semibold text-ink">
              {isDragActive ? "Drop images here" : "Upload product images"}
            </p>
            <p className="text-sm text-ink-soft">
              Drag & drop or click to select ({totalImages}/{maxImages})
            </p>
          </div>
        </div>
      </div>

      {tiles.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <AnimatePresence>
            {tiles.map((tile, index) => (
              <motion.div
                key={tile.key}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="group relative aspect-square"
              >
                <Image
                  src={tile.src || "/placeholder.jpg"}
                  alt={`Product image ${index + 1}`}
                  fill
                  className="rounded-xl object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    aria-label={`Remove image ${index + 1}`}
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={tile.remove}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                {index === 0 && (
                  <div className="absolute left-2 top-2 rounded-md bg-lime px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
                    Main
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {uploading && (
        <div className="flex items-center justify-center space-x-2 text-sm text-ink-soft">
          <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-lime-deep"></div>
          <span>Uploading images...</span>
        </div>
      )}
    </div>
  );
}
