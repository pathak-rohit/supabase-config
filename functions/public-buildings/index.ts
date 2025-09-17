// Supabase Edge Function: public-buildings
// Returns published, active buildings suitable for public/mobile consumption.
// Query params: search (optional), limit (default 20, max 100)

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

type Json = Record<string, unknown> | unknown[] | string | number | boolean | null;

function json(body: Json, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("Cache-Control", "public, max-age=60");
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Headers", "authorization, x-client-info, apikey, content-type");
  headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  return new Response(JSON.stringify(body), { ...init, headers });
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return json({ ok: true });
  }

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") ?? undefined;
    const limitParam = parseInt(url.searchParams.get("limit") ?? "20", 10);
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 20;

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return json({ ok: false, error: "Missing SUPABASE_URL or SERVICE_ROLE_KEY" }, { status: 500 });
    }

    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let query = supabase
      .from("buildings")
      .select("id,name,address,latitude,longitude,total_residents,created_at,status,is_active", { count: "exact" })
      .eq("is_active", true)
      .eq("status", "published")
      .order("total_residents", { ascending: false })
      .limit(limit);

    if (search) {
      query = query.or(`name.ilike.%${search}%,address.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) return json({ ok: false, error: error.message }, { status: 500 });

    return json({ ok: true, data: data ?? [] });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return json({ ok: false, error: msg }, { status: 500 });
  }
});
