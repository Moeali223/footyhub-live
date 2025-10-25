import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

// This endpoint is intended to be called by a scheduled job (e.g., Vercel Cron Job)
export async function GET(request: NextRequest) {
  // Protection: Check for a secret key to prevent unauthorized access
  // The secret key should be set as an environment variable in Vercel
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("Authorization");

  if (!cronSecret || !authHeader || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized. Invalid or missing cron secret." }, { status: 401 });
  }

  try {
    // Call the Supabase function to update match statuses
    const { error: functionError } = await supabase.rpc("move_finished_to_replays");

    if (functionError) {
      console.error("Error calling move_finished_to_replays function:", functionError);
      return NextResponse.json({ error: `Failed to update matches: ${functionError.message}` }, { status: 500 });
    }

    return NextResponse.json({ message: "Match statuses updated successfully by cron job." });

  } catch (error: any) {
    console.error("Cron job execution error:", error);
    return NextResponse.json({ error: `Cron job failed: ${error.message}` }, { status: 500 });
  }
}

