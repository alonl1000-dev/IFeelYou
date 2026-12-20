import ReactMarkdown from "react-markdown";

const components = {
  h2: (p) => <h2 className="mt-8 text-section-title" {...p} />,
  h3: (p) => <h3 className="mt-6 text-card-title" {...p} />,
  p: (p) => <p className="mt-3" {...p} />,
  ul: (p) => <ul className="mt-3 list-disc space-y-1 pr-6" {...p} />,
  ol: (p) => <ol className="mt-3 list-decimal space-y-1 pr-6" {...p} />,
  a: (p) => <a className="font-semibold text-primary underline underline-offset-4" {...p} />,
};

export default function Markdown({ children }) {
  return <div className="prose-width [&>*:first-child]:mt-0"><ReactMarkdown components={components}>{children || ""}</ReactMarkdown></div>;
}