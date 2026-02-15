import { useMutation, useQuery } from "@tanstack/react-query";
import { evaluateSupplement, fetchHistory } from "../lib/api";
import type { Goal, UserProfile } from "../../../packages/rules-engine/src/types";

export function useEvaluate() {
  return useMutation({
    mutationFn: ({
      supplementId,
      goal,
      userProfile,
    }: {
      supplementId: string;
      goal: Goal;
      userProfile: UserProfile;
    }) => evaluateSupplement(supplementId, goal, userProfile),
  });
}

export function useHistory() {
  return useQuery({
    queryKey: ["history"],
    queryFn: fetchHistory,
  });
}
