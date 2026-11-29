import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "זמן איכות" };
export const revalidate = 300;

const KIND: Record<string, string> = { podcast: "פודקאסט", video: "וידאו", article: "מאמר" };

export default async function ContentPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("content_items").select("id, kind, title, body, url").neq("kind", "faq").order("sort");
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="h1">זמן איכות</h1>
      <p className="mt-2 muted">שיחות, פרקים ומאמרים קצרים מהמטפלים שלנו.</p>
      <ul className="mt-8 space-y-3">
        {data?.map((c) => (
          <li key={c.id} className="card p-5">
            <span className="chip">{KIND[c.kind] ?? c.kind}</span>
            <h2 className="mt-2 font-semibold">{c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="hover:underline">{c.title}</a> : c.title}</h2>
            <p className="text-[15px] muted">{c.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
