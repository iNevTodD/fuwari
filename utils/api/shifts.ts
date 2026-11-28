import { createClient } from "@/utils/supabase/client";
import { Shift } from "@/types/Shift";

export const getShifts = async (): Promise<Shift[]> => {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("shifts")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return data;
};

export const addShift = async (
  shift: Omit<Shift, "id" | "user_id">,
): Promise<Shift> => {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("shifts")
    .insert(shift)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const deleteShift = async (id: string): Promise<void> => {
  const supabase = createClient();
  const { error } = await supabase.from("shifts").delete().eq("id", id);
  if (error) throw error;
};
