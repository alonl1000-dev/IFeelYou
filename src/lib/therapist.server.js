export const OPEN = ["booked", "confirmed"];
const HOUR = 3600000;

// The signed-in therapist's profile. Links a profile created for their Google email on first visit,
// or opens a pending one, so a therapist (or admin) always has a profile to work on.
export async function requireProfile(sr, user) {
  if (!["therapist", "admin"].includes(user.app_role)) throw new Error("אין הרשאה לאזור המטפל");
  const [mine] = await sr.entities.TherapistProfile.filter({ user_id: user.id });
  if (mine) return mine;
  const email = (user.email || "").toLowerCase();
  const [invited] = email ? await sr.entities.TherapistProfile.filter({ email }) : [];
  if (invited && !invited.user_id) return sr.entities.TherapistProfile.update(invited.id, { user_id: user.id });
  return sr.entities.TherapistProfile.create({ user_id: user.id, email, display_name: user.full_name || "מטפל/ת", status: "pending" });
}

export function onboardingSteps(p, ruleCount) {
  return {
    agreements: !!(p.ethics_signed_at && p.confidentiality_signed_at),
    google: !!p.google_connected,
    profile: !!(p.photo_url && p.bio && p.topic_ids?.length),
    availability: ruleCount > 0,
  };
}

// Google is not required to finish: until it's connected the therapist simply isn't matched.
export const onboardingDone = (s) => s.agreements && s.profile && s.availability;

export async function ownAppointment(sr, profile, id) {
  const a = await sr.entities.Appointment.get(id).catch((e) => {
    if (e.status === 404) return null;
    throw e;
  });
  if (!a || a.therapist_id !== profile.id) throw new Error("הפגישה לא נמצאה");
  return a;
}

// "Took place" / "didn't arrive" are open from the start until 24h after the end.
export const canMark = (a, now = Date.now()) =>
  OPEN.includes(a.status) && now >= Date.parse(a.start_at) && now <= Date.parse(a.end_at) + 24 * HOUR;

// Client phone only from 24h before until 24h after the appointment.
export const phoneVisible = (a, now = Date.now()) =>
  now >= Date.parse(a.start_at) - 24 * HOUR && now <= Date.parse(a.end_at) + 24 * HOUR;

export const firstName = (full) => (full || "").trim().split(/\s+/)[0] || "מטופל/ת";