import { supabase } from "@/lib/supabase";

export type Rating = {
  id: string;
  resource_id: string;
  user_id: string;
  rating: number;
  created_at: string;
};

export type Comment = {
  id: string;
  resource_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: {
    full_name: string;
  };
};

export const resourcesFeedbackService = {
  // ================= RATINGS =================

  async addRating(resourceId: string, userId: string, rating: number) {
    const { error } = await supabase.from("resource_ratings").insert({
      resource_id: resourceId,
      user_id: userId,
      rating,
    });

    if (error) throw error;
  },

  async updateRating(resourceId: string, userId: string, rating: number) {
    const { error } = await supabase
      .from("resource_ratings")
      .update({ rating })
      .eq("resource_id", resourceId)
      .eq("user_id", userId);

    if (error) throw error;
  },

  async getUserRating(resourceId: string, userId: string) {
    const { data, error } = await supabase
      .from("resource_ratings")
      .select("*")
      .eq("resource_id", resourceId)
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") throw error;

    return data as Rating | null;
  },

  async getRatings(resourceId: string) {
    const { data, error } = await supabase
      .from("resource_ratings")
      .select("rating")
      .eq("resource_id", resourceId);

    if (error) throw error;

    return data as { rating: number }[];
  },

  async getAverageRating(resourceId: string) {
    const { data, error } = await supabase
      .from("resource_ratings")
      .select("rating")
      .eq("resource_id", resourceId);

    if (error) throw error;

    if (!data || data.length === 0) return 0;

    const total = data.reduce((acc, r) => acc + r.rating, 0);
    return total / data.length;
  },

  async getAverageRatingsForResources(resourceIds: string[]) {
    const result: Record<string, { average: number; count: number }> = {};
    if (!resourceIds || resourceIds.length === 0) return result;

    const { data, error } = await supabase
      .from("resource_ratings")
      .select("resource_id, rating")
      .in("resource_id", resourceIds);

    if (error) throw error;

    const groups: Record<string, number[]> = {};
    (data as { resource_id: string; rating: number }[] | null)?.forEach((row) => {
      if (!groups[row.resource_id]) groups[row.resource_id] = [];
      groups[row.resource_id].push(row.rating);
    });

    for (const id of resourceIds) {
      const ratings = groups[id] || [];
      const count = ratings.length;
      const average = count > 0 ? ratings.reduce((a, b) => a + b, 0) / count : 0;
      result[id] = { average, count };
    }

    return result;
  },

  // ================= COMMENTS =================

  async addComment(resourceId: string, userId: string, content: string) {
    const { error } = await supabase.from("resource_comments").insert({
      resource_id: resourceId,
      user_id: userId,
      content,
    });

    if (error) throw error;
  },

  async deleteComment(commentId: string, userId: string) {
    const { error } = await supabase
      .from("resource_comments")
      .delete()
      .eq("id", commentId)
      .eq("user_id", userId);

    if (error) throw error;
  },

  async getComments(resourceId: string) {
    const { data, error } = await supabase
      .from("resource_comments")
      .select(`
        *,
        profiles(full_name)
      `)
      .eq("resource_id", resourceId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data as Comment[];
  },
};