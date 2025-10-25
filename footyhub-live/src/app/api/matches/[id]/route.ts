import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

// GET a single match by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!id) {
    return NextResponse.json({ error: "Match ID is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") { // PostgREST error code for "No rows found"
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }
    console.error("Error fetching match:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

// PUT (update) a match by ID (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!id) {
    return NextResponse.json({ error: "Match ID is required" }, { status: 400 });
  }

  // Basic Admin Authentication
  const adminPassword = process.env.ADMIN_PASS || "change-me-123";
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const matchData = await request.json();
    // Add validation for matchData here

    // Prevent updating created_at or id
    delete matchData.created_at;
    delete matchData.id;

    const { data, error } = await supabase
      .from("matches")
      .update(matchData)
      .eq("id", id)
      .select();

    if (error) {
      console.error("Error updating match:", error);
      if (error.code === "PGRST116") { // No rows found
        return NextResponse.json({ error: "Match not found to update" }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data ? data[0] : null);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

// DELETE a match by ID (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!id) {
    return NextResponse.json({ error: "Match ID is required" }, { status: 400 });
  }

  // Basic Admin Authentication
  const adminPassword = process.env.ADMIN_PASS || "change-me-123";
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase.from("matches").delete().eq("id", id);

  if (error) {
    console.error("Error deleting match:", error);
    if (error.code === "PGRST116") { // No rows found
        return NextResponse.json({ error: "Match not found to delete" }, { status: 404 });
      }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: "Match deleted successfully" }, { status: 200 });
}

