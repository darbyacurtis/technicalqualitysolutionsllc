import { createFileRoute } from "@tanstack/react-router";

const SAFE_PATH = /^[a-zA-Z0-9._/-]+$/;

export const Route = createFileRoute("/api/public/blog-media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const path = url.searchParams.get("path")?.trim() ?? "";
        if (!path || path.startsWith("/") || path.includes("..") || !SAFE_PATH.test(path)) {
          return new Response("Invalid media path", { status: 400 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("blog-media").createSignedUrl(path, 3600);
        if (error || !data?.signedUrl) {
          return new Response("Media not found", { status: 404 });
        }
        return new Response(null, {
          status: 302,
          headers: {
            Location: data.signedUrl,
            "Cache-Control": "public, max-age=1800",
          },
        });
      },
    },
  },
});