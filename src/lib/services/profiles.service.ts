import { createClient } from "@/lib/supabase/client";

export const profilesService = {
  async getAllUsers() {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async updateUserRole(id: string, role: string) {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role })
        .eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }
};
