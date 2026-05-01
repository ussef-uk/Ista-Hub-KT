import { NextRequest } from "next/server";
import {
  createServiceRoleClient,
  getAuthenticatedUser,
} from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate request
    const { user, error: authError } = await getAuthenticatedUser(req);
    if (authError || !user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Verify admin role
    const supabaseAdmin = createServiceRoleClient();
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return Response.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    // 3. Validate body
    const body = (await req.json()) as {
      title?: string;
      message?: string;
      link?: string;
    };
    const { title, message, link } = body;

    if (!title?.trim() || !message?.trim()) {
      return Response.json(
        { error: "Title and message are required" },
        { status: 400 }
      );
    }

    // 4. Fetch all user IDs
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from("profiles")
      .select("id");

    if (profilesError || !profiles) {
      return Response.json(
        { error: "Failed to fetch users" },
        { status: 500 }
      );
    }

    if (profiles.length === 0) {
      return Response.json({ success: true, count: 0 });
    }

    // 5. Batch insert notifications for all users
    const notifications = profiles.map((p) => ({
      user_id: p.id,
      title: title.trim(),
      message: message.trim(),
      type: "announcement" as const,
      link: link?.trim() || null,
      metadata: {},
    }));

    const { error: insertError } = await supabaseAdmin
      .from("notifications")
      .insert(notifications);

    if (insertError) {
      return Response.json(
        { error: "Failed to create notifications", details: insertError.message },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      count: notifications.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json(
      { error: "Internal server error", details: message },
      { status: 500 }
    );
  }
}
