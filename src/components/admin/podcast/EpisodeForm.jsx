import { useState } from "react";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import MediaField from "@/components/admin/podcast/MediaField";

// Add or edit one podcast episode.
export default function EpisodeForm({ initial, onSubmit, saving }) {
  const [f, setF] = useState(() => ({
    title: initial?.title ?? "",
    episode_label: initial?.episode_label ?? "",
    description: initial?.description ?? "",
    media_url: initial?.media_url ?? "",
    thumbnail_url: initial?.thumbnail_url ?? "",
    order: initial?.order ?? 0,
  }));
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const missing = !f.title.trim();

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...f, title: f.title.trim(), order: Number(f.order) || 0 });
      }}
    >
      <div className="space-y-1">
        <label htmlFor="ep-title" className="block font-semibold">
          כותרת *
        </label>
        <TextInput id="ep-title" value={f.title} onChange={(e) => set("title", e.target.value)} />
      </div>
      <div className="space-y-1">
        <label htmlFor="ep-label" className="block font-semibold">
          תגית הפרק
        </label>
        <TextInput
          id="ep-label"
          value={f.episode_label}
          placeholder="לדוגמה: פרק רביעי 🎧"
          onChange={(e) => set("episode_label", e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="ep-desc" className="block font-semibold">
          תיאור
        </label>
        <TextInput
          id="ep-desc"
          multiline
          value={f.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </div>
      <MediaField
        id="ep-media"
        label="קישור YouTube או קובץ מדיה"
        value={f.media_url}
        onChange={(v) => set("media_url", v)}
        accept="video/*,audio/*,.mp4,.mov,.webm,.mp3,.m4a,.wav,.ogg"
        placeholder="https://youtu.be/..."
        help="אפשר להדביק קישור YouTube או להעלות קובץ אודיו/וידאו מהמחשב."
      />
      <MediaField
        id="ep-thumb"
        label="תמונת רקע (לא חובה)"
        value={f.thumbnail_url}
        onChange={(v) => set("thumbnail_url", v)}
        accept="image/*"
        placeholder="https://..."
        help="ללא תמונה, יוצג תמונת התצוגה של הסרטון מיוטיוב."
      />
      <div className="space-y-1">
        <label htmlFor="ep-order" className="block font-semibold">
          סדר תצוגה
        </label>
        <TextInput
          id="ep-order"
          type="number"
          value={f.order}
          onChange={(e) => set("order", e.target.value)}
        />
        <p className="text-small text-muted-foreground">מספר קטן יותר מוצג ראשון (הראשון מסומן כחדש).</p>
      </div>
      <Button type="submit" disabled={missing} loading={saving}>
        לשמור
      </Button>
    </form>
  );
}