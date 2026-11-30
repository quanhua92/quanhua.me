import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async () => {
  return Response.json(
    {
      ok: true,
      site: "quanhua.me",
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
};
