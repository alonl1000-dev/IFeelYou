import { useState } from "react";
import { Play } from "lucide-react";

const youtubeId = (url) => url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];

// The video loads only after a click (no autoplay, nothing heavy on page load).
export default function VideoEmbed({ title, url }) {
  const [open, setOpen] = useState(false);
  const id = youtubeId(url);
  if (!id) {
    return <a href={url} target="_blank" rel="noopener noreferrer" className="btn-secondary">לצפייה<span className="sr-only"> ב{title} (נפתח בחלון חדש)</span></a>;
  }
  if (open) {
    return (
      <iframe
        className="aspect-video w-full rounded-[10px]"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="flex aspect-video w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-sand font-semibold text-foreground hover:bg-primary-soft"
    >
      <Play className="h-6 w-6 text-primary" aria-hidden="true" />
      לנגן את הסרטון<span className="sr-only">: {title}</span>
    </button>
  );
}