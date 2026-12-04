import { useCallback, useEffect, useRef, useState } from "react";
import type { Track } from "@/types/track";
import { ApiError, matchTracks } from "../services/converterApi";
import type { MatchingProgress, ReviewItem } from "../types";

const BATCH_SIZE = 10;

type MatchingState = {
  isMatching: boolean;
  progress: MatchingProgress | null;
  error: string | null;
  isUnauthorized: boolean;
};

const INITIAL_STATE: MatchingState = { isMatching: false, progress: null, error: null, isUnauthorized: false };

export const useMatching = (onComplete: (items: ReviewItem[]) => void) => {
  const [state, setState] = useState<MatchingState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setState(INITIAL_STATE);
  }, []);

  const start = useCallback(
    async (tracks: Track[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ isMatching: true, progress: { done: 0, total: tracks.length }, error: null, isUnauthorized: false });
      const items: ReviewItem[] = [];

      try {
        for (let index = 0; index < tracks.length; index += BATCH_SIZE) {
          const batch = tracks.slice(index, index + BATCH_SIZE);
          const { results } = await matchTracks({ tracks: batch }, controller.signal);

          items.push(
            ...results.map((result) => ({ result, selected: result.selected, included: result.selected !== null })),
          );
          setState((current) => ({ ...current, progress: { done: items.length, total: tracks.length } }));
        }

        setState(INITIAL_STATE);
        onComplete(items);
      } catch (error) {
        if (controller.signal.aborted) return;

        setState({
          isMatching: false,
          progress: null,
          error: error instanceof Error ? error.message : "Erro ao buscar faixas.",
          isUnauthorized: error instanceof ApiError && error.status === 401,
        });
      }
    },
    [onComplete],
  );

  return { ...state, start, cancel };
};
