import { createClient } from "@/lib/supabase/client";

export const marketplaceService = {
  async getAllItems() {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from("marketplace")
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

  async deleteItemAdmin(id: string) {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from("marketplace")
        .delete()
        .eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }
};
