export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    const missingVariables = [
      !url && "NEXT_PUBLIC_SUPABASE_URL",
      !publishableKey && "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ].filter((variable): variable is string => typeof variable === "string");
    throw new Error(
      `Missing Supabase environment variables: ${missingVariables.join(", ")}`,
    );
  }

  return { url, publishableKey };
}
