import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const EmptyState = ({ icon: Icon, title, description, children }: {
  icon: LucideIcon; title: string; description?: string; children?: ReactNode;
}) => (
  <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent">
      <Icon className="h-8 w-8 text-primary" />
    </div>
    <h3 className="text-lg font-bold text-foreground">{title}</h3>
    {description && <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>}
    {children && <div className="mt-5 flex justify-center gap-2">{children}</div>}
  </div>
);

export default EmptyState;
