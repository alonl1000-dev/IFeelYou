import { queryOptions } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => {
    const rows = await base44.entities.Settings.list();
    return rows[0] ?? { current_terms_version: "1.0" };
  },
  staleTime: 5 * 60 * 1000,
});

export const appRole = (user) => user?.app_role || "client";

export function needsTermsReaccept(user, settings) {
  return !!user?.terms_version && user.terms_version !== settings.current_terms_version;
}

export function isProfileComplete(user, settings) {
  return !!(
    user?.phone &&
    user?.gender &&
    user?.is_adult_confirmed &&
    user?.terms_version === settings.current_terms_version
  );
}

// 05XXXXXXXX → 9725XXXXXXXX
export const normalizeIsraeliMobile = (raw) => (raw || "").replace(/[\s-]/g, "");
export const isValidIsraeliMobile = (raw) => /^05\d{8}$/.test(normalizeIsraeliMobile(raw));
export const toIntlPhone = (raw) => "972" + normalizeIsraeliMobile(raw).slice(1);
export const toLocalPhone = (intl) => (intl?.startsWith("972") ? "0" + intl.slice(3) : intl || "");