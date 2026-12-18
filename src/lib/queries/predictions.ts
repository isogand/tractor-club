"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { asset } from "@/src/lib/asset";

export interface MyPrediction { matchId: string; club: number; opponent: number; settled: boolean; points: number }
export interface Crowd { total: number; win: number; draw: number; loss: number }
export interface PredictionsData { signedIn: boolean; mine: Record<string, MyPrediction>; crowd: Record<string, Crowd> }

export interface BoardRow { rank: number; name: string; points: number; exact: number; played: number; you: boolean }
export interface Board { top: BoardRow[]; mine: BoardRow | null; total: number }

export class SaveError extends Error {
  constructor(public code: "locked" | "unauthorized" | "failed") { super(code); }
}

const keys = {
  match: (ids: string[]) => ["predictions", "matches", ids.join(",")] as const,
  board: (range: string) => ["predictions", "board", range] as const,
};

/** One request for every match on the page: my picks + what the crowd thinks. */
export function usePredictions(ids: string[]) {
  return useQuery({
    queryKey: keys.match(ids),
    queryFn: async (): Promise<PredictionsData> => {
      const r = await fetch(asset(`/api/predictions?ids=${ids.join(",")}`));
      if (!r.ok) throw new Error("predictions");
      return r.json();
    },
    enabled: ids.length > 0,
    staleTime: 20_000,
  });
}

export function useSavePrediction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: { matchId: string; club: number; opponent: number }) => {
      const r = await fetch(asset("/api/predictions"), { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(p) });
      if (r.status === 401) throw new SaveError("unauthorized");
      if (r.status === 409) throw new SaveError("locked");
      if (!r.ok) throw new SaveError("failed");
      return p;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["predictions"] }),
  });
}

export function useLeaderboard(range: "week" | "all") {
  return useQuery({
    queryKey: keys.board(range),
    queryFn: async (): Promise<Board> => {
      const r = await fetch(asset(`/api/predictions/leaderboard?range=${range}`));
      if (!r.ok) throw new Error("board");
      return r.json();
    },
    staleTime: 30_000,
  });
}
