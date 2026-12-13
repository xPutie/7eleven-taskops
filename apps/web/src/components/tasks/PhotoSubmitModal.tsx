"use client";

import React, { useState } from "react";
import { Camera, Upload, X, CheckCircle2, AlertCircle } from "lucide-react";

interface PhotoSubmitModalProps {
  taskId: string;
  taskTitle: string;
  requirePhoto: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PhotoSubmitModal({
  taskId,
  taskTitle,
  requirePhoto,
  onClose,
  onSuccess,
}: PhotoSubmitModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const compressImage = (inputFile: File): Promise<File> => {
    return new Promise((resolve) => {
      if (!inputFile.type.startsWith("image/") || inputFile.size < 300 * 1024) {
        resolve(inputFile);
        return;
      }
      const img = new Image();
      const objUrl = URL.createObjectURL(inputFile);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(inputFile);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(inputFile);
              return;
            }
            resolve(
              new File([blob], inputFile.name.replace(/\.\w+$/, ".jpg"), {
                type: "image/jpeg",
              })
            );
          },
          "image/jpeg",
          0.78
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(inputFile);
      };
      img.src = objUrl;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const compressed = await compressImage(selected);
    setFile(compressed);
    setPreviewUrl(URL.createObjectURL(compressed));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requirePhoto && !file) {
      setError("Vui lòng chụp hoặc chọn ảnh báo cáo trước khi gửi.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      let imageUrl = "";
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const upRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const upData = await upRes.json();
        if (!upRes.ok) {
          setError(upData.error || "Tải ảnh lên thất bại.");
          setSubmitting(false);
          return;
        }
        imageUrl = upData.url;
      }

      const subRes = await fetch(`/api/tasks/${taskId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl, caption }),
      });
      const subData = await subRes.json();
      if (!subRes.ok) {
        setError(subData.error || "Không thể gửi báo cáo.");
        setSubmitting(false);
        return;
      }

      onSuccess();
    } catch {
      setError("Lỗi kết nối khi gửi báo cáo.");
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="min-w-0 pr-3">
            <h2
              id="submit-modal-title"
              className="font-heading text-lg font-bold text-slate-900 truncate"
            >
              Chụp ảnh báo cáo
            </h2>
            <p className="text-xs text-slate-500 truncate">{taskTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-brand-red-light p-3 text-sm font-medium text-brand-red border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Ảnh minh chứng hoàn thành {requirePhoto && <span className="text-brand-red">*</span>}
            </label>

            {previewUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={previewUrl}
                  alt="Ảnh xem trước báo cáo"
                  className="w-full max-h-64 object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreviewUrl(null);
                  }}
                  className="absolute top-2 right-2 rounded-lg bg-slate-900/75 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  Chụp lại
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-green/40 bg-brand-green-light/50 px-4 py-8 text-center cursor-pointer hover:bg-brand-green-light transition-colors">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-white mb-3">
                  <Camera className="h-6 w-6" aria-hidden="true" />
                </div>
                <span className="text-sm font-bold text-brand-green">
                  Bấm để mở Camera hoặc chọn ảnh
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Hỗ trợ chụp trực tiếp trên điện thoại (JPG, PNG, WEBP)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div>
            <label
              htmlFor="report-caption"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Ghi chú báo cáo (tùy chọn)
            </label>
            <textarea
              id="report-caption"
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Ví dụ: Đã châm đủ 3 khay nước suối và lau sạch kệ..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-3 text-sm font-bold text-white hover:bg-brand-green-dark disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Upload className="h-4 w-4 animate-bounce" aria-hidden="true" />
                  Đang gửi...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Gửi báo cáo
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
