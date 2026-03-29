import { createClient } from "@supabase/supabase-js";
import { getSupabaseServerConfig } from "@/lib/supabase-config";
import { NextResponse } from "next/server";

function getClient() {
  const { url, serviceRoleKey } = getSupabaseServerConfig();
  return createClient(url, serviceRoleKey);
}

export async function GET() {
  const supabase = getClient();
  const { data, error } = await supabase
    .from("site_content")
    .select("data")
    .eq("id", "main")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data.data);
}

export async function POST(request: Request) {
  const supabase = getClient();
  const body = await request.json();

  const { error } = await supabase
    .from("site_content")
    .update({ data: body, updated_at: new Date().toISOString() })
    .eq("id", "main");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
