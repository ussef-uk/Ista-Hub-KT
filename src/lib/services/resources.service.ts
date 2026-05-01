import { createClient } from "@/lib/supabase/client";

export const resourcesService = {
  async getAllResources() {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from("resources")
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

  async getResourceById(id: string) {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async deleteResourceAdmin(id: string) {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from("resources")
        .delete()
        .eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }
};
