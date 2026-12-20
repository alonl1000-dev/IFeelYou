import Card from "@/components/ui-kit/Card";
import Tag from "@/components/ui-kit/Tag";
import MediaPlayer from "@/components/podcast/MediaPlayer";
import { cn } from "@/lib/utils";

export default function EpisodeCard({ episode, highlight = false }) {
  return (
    <Card className={cn("space-y-4", highlight && "border-primary")}>
      {(episode.episode_label || highlight) && (
        <div className="flex flex-wrap items-center gap-2">
          {episode.episode_label && <Tag>{episode.episode_label}</Tag>}
          {highlight && <Tag className="bg-sand text-foreground">הפרק החדש ביותר</Tag>}
        </div>
      )}
      <h3 className="text-card-title">{episode.title}</h3>
      <MediaPlayer title={episode.title} url={episode.media_url} thumbnailUrl={episode.thumbnail_url} />
      {episode.description && <p className="text-muted-foreground">{episode.description}</p>}
    </Card>
  );
}