"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Upload, Loader2 } from "lucide-react";

export function UploadForm() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const qc = useQueryClient();

  const upload = useCallback(
    async (file: File) => {
      setUploading(true);
      setError(null);
      const fd = new FormData();
      fd.append("file", file);

      try {
        const res = await fetch("/api/datasets/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
        qc.invalidateQueries({ queryKey: ["datasets"] });
        router.push(`/datasets/${data.id}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [router, qc],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) upload(f);
      }}
      className={`relative rounded-xl border-2 border-dashed p-10 text-center transition ${
        dragging
          ? "border-blue-400 bg-blue-50"
          : "border-slate-300 bg-white hover:border-slate-400"
      }`}
    >
      {uploading ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-500">Uploading and validating…</p>
        </div>
      ) : (
        <>
          <Upload className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm text-slate-600">
            Drag & drop a <strong>.duckdb</strong> file here, or{" "}
            <label className="cursor-pointer font-medium text-blue-600 hover:text-blue-700">
              browse
              <input
                type="file"
                accept=".duckdb"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f);
                }}
              />
            </label>
          </p>
        </>
      )}
      {error && (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
