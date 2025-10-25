import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

// GET all matches or filter by status (live, upcoming, today)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status"); // 'live', 'upcoming', 'today', 'replays'

  let query = supabase.from("matches").select("*").order("kick_off_datetime", { ascending: true });

  const now = new Date();
  const twelveHoursFromNow = new Date(now.getTime() + 12 * 60 * 60 * 1000);
  const twelveHoursAgo = new Date(now.getTime() - 12 * 60 * 60 * 1000);

  if (status === "live") {
    query = query.eq("is_live", true).eq("is_finished", false);
  } else if (status === "today") {
    query = query.gte("kick_off_datetime", twelveHoursAgo.toISOString())
                 .lte("kick_off_datetime", twelveHoursFromNow.toISOString())
                 .eq("is_finished", false);
  } else if (status === "upcoming") {
    query = query.gt("kick_off_datetime", twelveHoursFromNow.toISOString()).eq("is_finished", false);
  } else if (status === "replays") {
    query = query.eq("is_finished", true).order("kick_off_datetime", { ascending: false });
  }
  // If no status or an invalid status, fetch all non-finished matches by default for general views, or handle as error
   else if (!status) {
    query = query.eq("is_finished", false);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching matches:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// POST a new match (Admin only)
export async function POST(request: NextRequest) {
  // Basic Admin Authentication (replace with more secure method for production)
  const adminPassword = process.env.ADMIN_PASS || "change-me-123";
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
    // If using Basic Auth, it would be: 
    // const b64auth = (authHeader || ":").split(" ")[1] || "";
    // const [login, password] = Buffer.from(b64auth, "base64").toString().split(":");
    // if (login !== "admin" || password !== adminPassword) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }
  }

  try {
    const matchData = await request.json();
    // Add validation for matchData here (e.g., using Zod)

    const { data, error } = await supabase.from("matches").insert([matchData]).select();

    if (error) {
      console.error("Error creating match:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data ? data[0] : null, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

