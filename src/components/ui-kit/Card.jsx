import { cn } from "@/lib/utils";

// Surface card: 12px radius, 1px border, soft shadow on hover only.
export default function Card({ as: Tag = "div", interactive = false, className, children, ...props }) {
  return (
    <Tag
      className={cn(
        "rounded-[12px] border border-border bg-surface p-4 md:p-6",
        interactive && "transition-shadow duration-200 ease-out hover:shadow-md",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}