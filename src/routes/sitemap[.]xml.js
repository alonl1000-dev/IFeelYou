import { createFileRoute } from "@tanstack/react-router";

const STATIC = ["/", "/therapists", "/how-it-works", "/about", "/quality-time", "/testimonials", "/join", "/contact", "/community", "/terms", "/privacy", "/accessibility", "/start"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const origin = new URL(request.url).origin;
        const page = await context.getBase44().asServiceRole.entities.TherapistProfile.filter({ status: "active" }, { limit: 500 });
        const profiles = Array.isArray(page) ? page : page.items;
        const urls = [...STATIC, ...profiles.map((p) => `/therapists/${p.id}`)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${origin}${u}</loc></url>`)
          .join("\n")}\n</urlset>`;
        return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      },
    },
  },
});