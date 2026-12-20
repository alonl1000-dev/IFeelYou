import { useState } from "react";
import { inputClass } from "@/components/ui-kit/TextInput";
import ConfirmAction from "@/components/admin/ConfirmAction";
import useAdminAction from "@/components/admin/useAdminAction";
import { setUserRole } from "@/lib/admin-ops-fns";
import { ROLE_LABEL } from "@/lib/labels";

// Double confirmation: choose the new role, then confirm in a dialog.
export default function UserRoleRow({ u, onChanged }) {
  const [role, setRole] = useState(u.app_role);
  const m = useAdminAction(setUserRole, "התפקיד עודכן");
  const toAdmin = role === "admin";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="font-semibold">{u.name || "ללא שם"}</p>
        <p className="text-small text-muted-foreground" dir="ltr">{u.email}</p>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor={`role-${u.id}`} className="sr-only">תפקיד של {u.email}</label>
        <select id={`role-${u.id}`} className={`${inputClass} h-12 w-36`} value={role} onChange={(e) => setRole(e.target.value)}>
          {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <ConfirmAction
          label="לשמור"
          disabled={role === u.app_role || m.isPending}
          title={`לשנות את התפקיד ל${ROLE_LABEL[role]}?`}
          description={toAdmin ? "מנהל/ת יכול/ה לראות ולשנות את כל המידע במערכת, כולל פניות רגישות." : `${u.email} יקבל/תקבל הרשאות של ${ROLE_LABEL[role]}.`}
          onConfirm={() => m.mutate({ id: u.id, app_role: role }, { onSuccess: onChanged, onError: () => setRole(u.app_role) })}
        />
      </div>
    </div>
  );
}