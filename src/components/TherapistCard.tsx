import Link from "next/link";

export type TherapistRow = {
  id: string;
  display_name: string;
  title: string;
  bio: string;
  photo_url: string | null;
  years_experience: number;
  therapist_methods: { methods: { name: string } | null }[];
  therapist_topics: { topics: { name: string } | null }[];
};

export const THERAPIST_SELECT =
  "id, display_name, title, bio, photo_url, years_experience, therapist_methods(methods(name)), therapist_topics(topics(name))";

export function Avatar({ name, url, size = 56 }: { name: string; url: string | null; size?: number }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent"
      style={{ width: size, height: size, fontSize: size / 2.8 }}
    >
      {initials}
    </span>
  );
}

export function TherapistCard({ t, children }: { t: TherapistRow; children?: React.ReactNode }) {
  const methods = t.therapist_methods.map((m) => m.methods?.name).filter(Boolean);
  const topics = t.therapist_topics.map((m) => m.topics?.name).filter(Boolean);
  return (
    <article className="card flex flex-col gap-4 p-5">
      <div className="flex items-center gap-4">
        <Avatar name={t.display_name} url={t.photo_url} />
        <div>
          <h3 className="font-semibold">
            <Link href={`/therapists/${t.id}`} className="hover:underline underline-offset-2">{t.display_name}</Link>
          </h3>
          <p className="text-sm muted">{t.title} · {t.years_experience} שנות ניסיון</p>
        </div>
      </div>
      <p className="text-[15px] leading-relaxed line-clamp-3">{t.bio}</p>
      <div className="flex flex-wrap gap-1.5">
        {methods.map((m) => <span key={m} className="chip border-accent/30 text-accent">{m}</span>)}
        {topics.map((m) => <span key={m} className="chip">{m}</span>)}
      </div>
      {children}
    </article>
  );
}
