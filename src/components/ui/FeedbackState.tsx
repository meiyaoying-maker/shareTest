"use client";

import React from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { copy } from "../../lib/copy";

type FeedbackVariant = "loading" | "empty" | "error";

interface FeedbackStateProps {
  variant: FeedbackVariant;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const variantStyles: Record<FeedbackVariant, { icon: React.ReactNode; iconTone: string }> = {
  loading: {
    icon: <Loader2 size={24} className="animate-spin" />,
    iconTone: "text-[#d1f366]",
  },
  empty: {
    icon: <Inbox size={24} />,
    iconTone: "text-slate-500 dark:text-slate-300",
  },
  error: {
    icon: <AlertTriangle size={24} />,
    iconTone: "text-red-500",
  },
};

export const FeedbackState: React.FC<FeedbackStateProps> = ({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}) => {
  const defaults = {
    loading: {
      title: copy.feedback.loadingTitle,
      description: copy.feedback.loadingDescription,
    },
    empty: {
      title: copy.feedback.emptyTitle,
      description: copy.feedback.emptyDescription,
    },
    error: {
      title: copy.feedback.errorTitle,
      description: copy.feedback.errorDescription,
    },
  }[variant];

  const visual = variantStyles[variant];

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-6 text-center ${className}`}>
      <div className="w-16 h-16 rounded-2xl border border-[var(--feedback-border)] bg-[var(--feedback-bg-light)] dark:bg-[var(--feedback-bg-dark)] backdrop-blur-md flex items-center justify-center shadow-sm">
        <span className={visual.iconTone}>{visual.icon}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
        {title ?? defaults.title}
      </h3>
      <p className="mt-2 text-sm text-[var(--feedback-muted-light)] dark:text-[var(--feedback-muted-dark)] max-w-md">
        {description ?? defaults.description}
      </p>
      {onAction && (
        <button
          onClick={onAction}
          className="mt-5 px-4 py-2 rounded-full bg-[#d1f366] text-slate-900 text-sm font-semibold hover:bg-[#bce055] transition-colors"
        >
          {actionLabel ?? copy.feedback.back}
        </button>
      )}
    </div>
  );
};
