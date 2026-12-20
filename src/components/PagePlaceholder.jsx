import { Link } from "@tanstack/react-router";

// Temporary page shell for sections built in later parts of the spec.
export default function PagePlaceholder({ title, children }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="text-page-title">{title}</h1>
      <p className="prose-width mt-4 text-muted-foreground">
        {children || "העמוד הזה נמצא בבנייה ויהיה זמין בקרוב."}
      </p>
      <Link to="/" className="btn-link mt-6">חזרה לדף הבית</Link>
    </div>
  );
}