import { art } from "@/rendering/card";
import { sample, themes } from "@/domain/templates";

// Only the public sample artwork is served here. Personal drafts stay local.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return themes.map((_, id) => ({ id: String(id) }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const index = themes.findIndex((_, n) => String(n) === id);
  if (index === -1) return new Response(null, { status: 404 });
  return new Response(art(sample(index)), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; font-src data:",
    },
  });
}
