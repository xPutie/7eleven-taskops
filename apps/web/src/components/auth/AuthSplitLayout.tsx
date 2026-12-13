"use client";

import React from "react";

interface AuthSplitLayoutProps {
  title: string;
  subtitle?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  children: React.ReactNode;
}

export function AuthSplitLayout({
  title,
  subtitle,
  heroTitle = "7-ELEVEN TASKOPS",
  heroSubtitle = "VẬN HÀNH CHUẨN XÁC TỪNG CA",
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden bg-[#004D3A]">
      {/* Full-bleed blurred outer backdrop matching the template */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: "url('/auth-bg.svg')" }}
      />
      <div className="absolute inset-0 bg-[#003B2C]/55 backdrop-blur-sm" />

      {/* Centered Floating Split Card */}
      <div className="relative z-10 w-full max-w-5xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[540px]">
        {/* Top 7-Eleven tri-color accent */}
        <div className="absolute top-0 inset-x-0 h-1.5 seven-eleven-stripe z-30" />

        {/* Left Panel: Clean White Form */}
        <div className="relative w-full lg:w-[44%] bg-white px-6 py-9 sm:px-10 sm:py-11 flex flex-col justify-center z-20">
          {/* Organic wavy SVG edge overlapping the right photo panel */}
          <svg
            aria-hidden="true"
            viewBox="0 0 60 600"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-0 -right-11 h-full w-12 text-white fill-current pointer-events-none"
          >
            <path d="M0,0 L18,0 C34,35 12,68 28,105 C44,142 15,175 32,215 C48,255 14,295 30,335 C46,375 18,415 34,455 C48,495 16,535 28,570 L16,600 L0,600 Z" />
          </svg>

          <div className="w-full max-w-xs mx-auto space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green text-white font-heading font-extrabold text-sm shadow-sm">
                7-11
              </div>
              <span className="font-heading font-bold text-sm text-slate-700">
                TaskOps
              </span>
            </div>

            <div>
              <h1 className="font-heading text-2xl font-extrabold uppercase tracking-wide text-slate-900">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
              )}
            </div>

            {children}
          </div>
        </div>

        {/* Right Panel: Scenic 7-Eleven Store Visual */}
        <div className="hidden lg:flex lg:w-[56%] relative flex-col justify-end p-10 overflow-hidden bg-[#005943]">
          <img
            src="/auth-bg.svg"
            alt="Không gian cửa hàng 7-Eleven hiện đại"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="relative z-10 text-right space-y-1">
            <p className="font-heading text-3xl xl:text-4xl font-extrabold uppercase tracking-tight text-white drop-shadow-md">
              {heroTitle}
            </p>
            <p className="font-heading text-sm xl:text-base font-bold uppercase tracking-widest text-emerald-200 drop-shadow">
              {heroSubtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
