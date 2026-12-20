import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import TextInput from "@/components/ui-kit/TextInput";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import AdminPage from "@/components/admin/AdminPage";
import UserRoleRow from "@/components/admin/UserRoleRow";
import { searchUsers } from "@/lib/admin-ops-fns";

export const Route = createFileRoute("/_authed/admin/users")({ component: UsersPage });

function UsersPage() {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const search = useServerFn(searchUsers);
  const r = useQuery({ queryKey: ["admin-users", q], queryFn: () => search({ data: { q } }) });
  return (
    <AdminPage title="משתמשים ותפקידים">
      <form role="search" className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setQ(input); }}>
        <label htmlFor="user-q" className="sr-only">חיפוש לפי מייל</label>
        <TextInput id="user-q" type="search" dir="ltr" className="text-right" placeholder="חיפוש לפי מייל" value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit" className="btn-primary" aria-label="חיפוש"><Search className="h-5 w-5" aria-hidden="true" /></button>
      </form>
      {r.isLoading && <ListSkeleton rows={3} />}
      {r.isError && <ErrorState onRetry={() => r.refetch()} />}
      {r.data && !r.data.length && <EmptyState title="לא נמצאו משתמשים" />}
      <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
        {r.data?.map((u) => <li key={u.id}><UserRoleRow u={u} onChanged={() => r.refetch()} /></li>)}
      </ul>
    </AdminPage>
  );
}