import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// Plays an Agora video track into a box; shows `placeholder` when there is no video.
export default function VideoTile({ track, placeholder, label, className, mirror }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!track || !ref.current) return;
    track.play(ref.current, { fit: "cover", mirror: !!mirror });
    return () => track.stop();
  }, [track, mirror]);

  return (
    <div role="img" aria-label={label} className={cn("relative overflow-hidden bg-emergency", className)}>
      {track ? <div ref={ref} className="absolute inset-0" /> : (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-primary-foreground">{placeholder}</div>
      )}
    </div>
  );
}