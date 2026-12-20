import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import ChoiceCard from "@/components/ui-kit/ChoiceCard";
import PhotoUpload from "@/components/therapist/profile/PhotoUpload";
import MultiTags from "@/components/therapist/profile/MultiTags";
import { updateTherapistProfile } from "@/lib/therapist-fns";

const LANGS = ["עברית", "אנגלית", "רוסית", "ערבית", "צרפתית", "ספרדית", "אמהרית"].map((l) => ({ id: l, name: l }));

function validate(f) {
  const e = {};
  if (f.display_name.trim().length < 2) e.display_name = "יש להזין שם תצוגה";
  if (!f.photo_url) e.photo_url = "צריך להעלות תמונה";
  if (f.bio.trim().length < 20) e.bio = "כמה משפטים לפחות (20 תווים ומעלה)";
  if (!f.topic_ids.length) e.topic_ids = "יש לבחור לפחות נושא אחד";
  if (!f.languages.length) e.languages = "יש לבחור לפחות שפה אחת";
  if (!f.gender) e.gender = "יש לבחור";
  return e;
}

export default function TherapistProfileForm({ profile, topics, onSaved, saveLabel = "לשמור את הפרופיל" }) {
  const [f, setF] = useState({ ...profile, languages: profile.languages.length ? profile.languages : ["עברית"] });
  const [errors, setErrors] = useState({});
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const save = useServerFn(updateTherapistProfile);
  const m = useMutation({
    mutationFn: () => save({ data: { display_name: f.display_name, photo_url: f.photo_url, bio: f.bio, topic_ids: f.topic_ids, languages: f.languages, gender: f.gender, max_sessions_per_week: Number(f.max_sessions_per_week) } }),
    onSuccess: () => { toast.success("הפרופיל נשמר"); onSaved?.(); },
  });
  const submit = () => { const e = validate(f); setErrors(e); if (!Object.keys(e).length) m.mutate(); };

  return (
    <div className="space-y-6">
      <PhotoUpload value={f.photo_url} onChange={(photo_url) => set({ photo_url })} error={errors.photo_url} />
      <Field id="tp-name" label="שם תצוגה" error={errors.display_name}>
        {(a) => <TextInput id="tp-name" maxLength={60} value={f.display_name} onChange={(e) => set({ display_name: e.target.value })} {...a} />}
      </Field>
      <Field id="tp-bio" label="קצת עליי" help={`${f.bio.length}/600 תווים`} error={errors.bio}>
        {(a) => <TextInput multiline id="tp-bio" maxLength={600} value={f.bio} onChange={(e) => set({ bio: e.target.value })} {...a} />}
      </Field>
      <MultiTags label="נושאים שאני עובד/ת איתם" options={topics} value={f.topic_ids} onChange={(topic_ids) => set({ topic_ids })} error={errors.topic_ids} />
      <MultiTags label="שפות" options={LANGS} value={f.languages} onChange={(languages) => set({ languages })} error={errors.languages} />
      <fieldset className="space-y-2">
        <legend className="font-semibold">מגדר (להתאמה למטופלים שביקשו)</legend>
        {[["female", "מטפלת"], ["male", "מטפל"], ["other", "אחר"]].map(([v, l]) => (
          <ChoiceCard key={v} name="tp-gender" value={v} checked={f.gender === v} onChange={() => set({ gender: v })}>{l}</ChoiceCard>
        ))}
        {errors.gender && <p role="alert" className="text-small font-semibold text-destructive">{errors.gender}</p>}
      </fieldset>
      <Field id="tp-max" label="כמה פגישות בשבוע לכל היותר" help="מעל המכסה לא יוצעו מועדים באותו שבוע">
        {(a) => <TextInput id="tp-max" type="number" min={1} max={20} className="w-28" value={f.max_sessions_per_week} onChange={(e) => set({ max_sessions_per_week: e.target.value })} {...a} />}
      </Field>
      {m.error && <p role="alert" className="font-semibold text-destructive">השמירה לא הצליחה. אפשר לנסות שוב.</p>}
      <Button className="w-full sm:w-auto" loading={m.isPending} onClick={submit}>{saveLabel}</Button>
    </div>
  );
}