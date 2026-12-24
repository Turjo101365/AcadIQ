import { Brain } from "lucide-react";

const tones = {
  success: "border-success-border bg-success-bg text-success",
  warning: "border-warning-border bg-warning-bg text-warning",
  error: "border-error-border bg-error-bg text-error",
} as const;

export function PreviewTile({
  icon: Icon,
  label,
  value,
  note,
  tone,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
  note: string;
  tone: keyof typeof tones;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <p className="mt-2 tnum text-xl font-bold tracking-tight">{value}</p>
      <p className={`mt-3 rounded-md border px-2 py-1.5 text-xs leading-snug ${tones[tone]}`}>{note}</p>
    </div>
  );
}
