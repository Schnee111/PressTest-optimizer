import type { ReactNode } from "react";

type WorkflowStepProps = {
  step: string;
  title: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
};

export function WorkflowStep({ step, title, description, children, actions }: WorkflowStepProps) {
  return (
    <section className="rounded-lg border border-line bg-panel shadow-panel print-card">
      <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center rounded-full bg-field px-3 py-1 text-xs font-semibold text-press">
            {step}
          </div>
          <h2 className="text-balance text-xl font-semibold text-ink">{title}</h2>
          <p className="mt-1 max-w-3xl text-pretty text-sm leading-5 text-steel">{description}</p>
        </div>
        {actions ? <div className="no-print shrink-0">{actions}</div> : null}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
