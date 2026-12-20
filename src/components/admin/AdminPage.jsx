import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";

export default function AdminPage({ title, actions, children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-page-title">{title}</h1>
        {actions}
      </div>
      {children}
    </div>
  );
}

export const adminPending = () => <ListSkeleton rows={4} />;
export const adminError = ({ reset }) => <ErrorState onRetry={reset} />;