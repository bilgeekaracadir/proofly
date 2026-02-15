import { supabase } from "./supabase";
import type { SupplementRow, EvaluateResponse, EvaluationRow } from "../types";
import type { UserProfile, Goal } from "../../../packages/rules-engine/src/types";

export async function fetchSupplements(): Promise<SupplementRow[]> {
  const { data, error } = await supabase
    .from("supplements")
    .select("*")
    .order("name");
  if (error) throw error;
  return data || [];
}

export async function fetchSupplement(id: string): Promise<SupplementRow | null> {
  const { data, error } = await supabase
    .from("supplements")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function searchSupplements(query: string): Promise<SupplementRow[]> {
  const { data, error } = await supabase
    .from("supplements")
    .select("*")
    .ilike("name", `%${query}%`)
    .order("name")
    .limit(20);
  if (error) throw error;
  return data || [];
}

export async function evaluateSupplement(
  supplementId: string,
  goal: Goal,
  userProfile: UserProfile
): Promise<EvaluateResponse> {
  const { data, error } = await supabase.functions.invoke("evaluate", {
    body: {
      supplement_id: supplementId,
      goal,
      user_profile: userProfile,
    },
  });
  if (error) throw error;
  return data as EvaluateResponse;
}

export async function fetchHistory(): Promise<
  (EvaluationRow & { supplement_name?: string })[]
> {
  const { data, error } = await supabase
    .from("evaluations")
    .select("*, supplements(name)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data || []).map((row: Record<string, unknown>) => ({
    ...(row as EvaluationRow),
    supplement_name: (row.supplements as { name: string } | null)?.name,
  }));
}
