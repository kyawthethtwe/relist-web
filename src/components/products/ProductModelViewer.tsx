"use client";

import { useEffect, useState } from "react";

interface ProductModelViewerProps {
  src: string;
  alt: string;
}

// Interactive 3D preview using <model-viewer>. The custom element touches
// window at import time, so it is registered on the client only.
export default function ProductModelViewer({ src, alt }: ProductModelViewerProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("@google/model-viewer").then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex h-[320px] items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-500">
        Loading 3D viewer...
      </div>
    );
  }

  return (
    <model-viewer
      src={src}
      alt={alt}
      camera-controls
      auto-rotate
      ar
      style={{
        width: "100%",
        height: "320px",
        borderRadius: "1rem",
        backgroundColor: "#f8fafc",
      }}
    />
  );
}
