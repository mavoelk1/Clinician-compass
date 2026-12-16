"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseProfileForm } from "@/lib/profile";

export async function saveProfile(formData: FormData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?next=/profile");

  const profile = parseProfileForm(formData);
  const { error } = await supabase
    .from("career_profiles")
    .upsert({ user_id: data.user.id, ...profile, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  redirect(error ? "/profile?error=1" : "/roadmap");
}
