import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Camera,
  RotateCcw,
  CircleDot,
} from "lucide-react";
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  TaskStatus,
  TaskPriority,
  getTimeRemainingInfo,
} from "@/lib/constants";

export function TaskStatusBadge({ status }: { status: string }) {
  const s = status as TaskStatus;
  const label = STATUS_LABELS[s] || status;

  switch (s) {
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
          {label}
        </span>
      );
    case "PENDING_REVIEW":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-800 ring-1 ring-inset ring-orange-600/20 whitespace-nowrap">
          <Camera className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
          {label}
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-600/20 whitespace-nowrap">
          <CircleDot className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
          {label}
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-600/20 whitespace-nowrap">
          <RotateCcw className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
          {label}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-500/20 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          {label}
        </span>
      );
  }
}

export function PriorityBadge({ priority }: { priority: string }) {
  const p = priority as TaskPriority;
  const label = PRIORITY_LABELS[p] || priority;

  if (p === "HIGH") {
    return (
      <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-brand-red whitespace-nowrap">
        {label}
      </span>
    );
  }
  if (p === "MEDIUM") {
    return (
      <span className="inline-flex items-center rounded-md bg-orange-50 px-2 py-0.5 text-xs font-semibold text-orange-700 whitespace-nowrap">
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
      {label}
    </span>
  );
}

export function DeadlineBadge({
  deadline,
  status,
}: {
  deadline: string | Date;
  status: string;
}) {
  const info = getTimeRemainingInfo(deadline, status);

  if (info.urgency === "done") {
    return null;
  }
  if (info.urgency === "overdue") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-brand-red px-2 py-0.5 text-xs font-bold text-white whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        {info.label}
      </span>
    );
  }
  if (info.urgency === "soon") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-brand-orange px-2 py-0.5 text-xs font-bold text-white whitespace-nowrap">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        {info.label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
      {info.label}
    </span>
  );
}
