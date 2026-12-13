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
  heroTitle = "7-ELEVEN TASKOPS",
  heroSubtitle = "VẬN HÀNH CHUẨN XÁC TỪNG CA",
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-8 lg:p-12 overflow-hidden bg-[#022C22]">
      {/* Vivid Full-Bleed Outer Backdrop (matching template) */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/auth-bg.svg')" }}
      />
      <div className="absolute inset-0 bg-black/20" />

      {/* Centered Floating Split Card with deep shadow */}
      <div className="relative z-10 w-full max-w-5xl rounded-md bg-white shadow-[0_28px_70px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col lg:flex-row min-h-[530px]">
        {/* Left Panel: Clean White Form */}
        <div className="relative w-full lg:w-[42%] bg-white px-7 py-10 sm:px-11 sm:py-12 flex flex-col justify-center z-20">
          {/* Fine Torn-Paper Jagged Edge SVG overlapping the right visual panel */}
          <svg
            aria-hidden="true"
            viewBox="0 0 60 600"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-0 -right-12 h-full w-14 text-white fill-current pointer-events-none drop-shadow-[4px_0_6px_rgba(0,0,0,0.18)]"
          >
            <path d="M0,0 L28,0 L35,14 L22,26 L38,40 L26,53 L41,68 L29,82 L44,97 L25,112 L39,126 L27,141 L43,156 L30,170 L46,186 L24,201 L38,215 L26,230 L42,245 L28,260 L45,276 L23,291 L39,306 L27,321 L44,336 L29,351 L41,366 L24,382 L38,397 L26,412 L45,427 L28,442 L40,457 L25,472 L43,488 L27,503 L39,518 L24,533 L41,549 L29,564 L36,580 L25,600 L0,600 Z" />
          </svg>

          <div className="w-full max-w-xs mx-auto space-y-6">
            <h1 className="font-heading text-2xl font-extrabold uppercase tracking-wider text-slate-900">
              {title}
            </h1>

            {children}
          </div>
        </div>

        {/* Right Panel: Rich 7-Eleven Storefront Visual */}
        <div className="hidden lg:flex lg:w-[58%] relative flex-col justify-end p-10 overflow-hidden bg-[#022C22]">
          <img
            src="/auth-bg.svg"
            alt="Cửa hàng 7-Eleven về đêm"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

          <div className="relative z-10 text-right space-y-0.5">
            <p className="font-heading text-3xl xl:text-4xl font-extrabold uppercase tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
              {heroTitle}
            </p>
            <p className="font-heading text-sm xl:text-base font-bold uppercase tracking-widest text-emerald-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
              {heroSubtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
