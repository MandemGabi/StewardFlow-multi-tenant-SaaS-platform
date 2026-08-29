import type { LucideIcon } from "lucide-react";
import { Card, CardContent, Skeleton } from "@stewardflow/ui";
import { cn } from "@stewardflow/ui";

export function StatTile({
  label,
  value,
  icon: Icon,
  isLoading,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  isLoading: boolean;
  tone?: "default" | "warning";
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            tone === "warning" ? "bg-warning/15 text-warning" : "bg-primary/10 text-primary",
          )}
        >
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          {isLoading ? <Skeleton className="mt-1 h-6 w-20" /> : <p className="text-xl font-semibold">{value}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
