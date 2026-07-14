import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-granite-800/15 bg-parchment-50/60 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-wine-500/10 text-wine-700">
        <Icon size={26} strokeWidth={1.75} />
      </span>
      <div className="space-y-1.5">
        <p className="font-display text-lg font-semibold text-granite-900">{title}</p>
        <p className="mx-auto max-w-xs text-sm leading-relaxed text-granite-500">{description}</p>
      </div>
      {action}
    </div>
  );
}
