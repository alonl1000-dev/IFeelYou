const youtubeId = (url) => url?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
const isAudio = (url) => /\.(mp3|m4a|wav|ogg|oga|aac)(\?|$)/i.test(url || "");

// YouTube embedded in place, or an uploaded video/audio file played in place.
export default function MediaPlayer({ title, url, thumbnailUrl }) {
  if (!url) return null;

  const id = youtubeId(url);
  if (id) {
    return (
      <iframe
        className="aspect-video w-full rounded-[10px]"
        src={`https://www.youtube.com/embed/${id}`}
        title={title}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  }

  if (isAudio(url)) return <audio controls preload="none" src={url} className="w-full" />;

  return (
    <video
      controls
      preload="none"
      poster={thumbnailUrl || undefined}
      src={url}
      className="aspect-video w-full rounded-[10px] bg-emergency"
    />
  );
}