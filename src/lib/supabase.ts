import { createClient } from "@supabase/supabase-js";
import { Memory, MemoryFormData } from "./types";

const supabaseUrl = "https://wchjfzzvieaeuylnploq.supabase.co";
const supabaseAnonKey = "sb_publishable_cPIo-cgIZhTiOwYRqq4fVg_CFtB8znm";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/* Memories CRUD — all client-side */

export async function fetchMemories(): Promise<Memory[]> {
  const { data, error } = await supabase
    .from("memories")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) throw error;
  return data as Memory[];
}

export async function fetchMemory(id: string): Promise<Memory | null> {
  const { data, error } = await supabase
    .from("memories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Memory;
}

export async function createMemory(form: MemoryFormData): Promise<Memory> {
  const { data, error } = await supabase
    .from("memories")
    .insert(form)
    .select()
    .single();

  if (error) throw error;
  return data as Memory;
}

export async function updateMemory(id: string, form: MemoryFormData): Promise<void> {
  const { error } = await supabase
    .from("memories")
    .update(form)
    .eq("id", id);

  if (error) throw error;
}

export async function deleteMemory(id: string): Promise<void> {
  const { error } = await supabase.from("memories").delete().eq("id", id);
  if (error) throw error;
}

/* File upload */

export async function uploadImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from("memories")
    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabase.storage.from("memories").getPublicUrl(fileName);
  return data.publicUrl;
}
