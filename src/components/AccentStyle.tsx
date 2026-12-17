import { accentCss, DEFAULT_ACCENT, isAccent } from "@/lib/theme/accent";
import { createClient } from "@/lib/supabase/server";

/** Applies the signed-in person's accent. Render inside <Suspense>: it reads the session. */
export async function AccentStyle() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("user_settings").select("accent").maybeSingle();
  const accent = isAccent(data?.accent) ? data.accent : DEFAULT_ACCENT;
  const css = accentCss(accent);
  return css ? <style>{css}</style> : null;
}
