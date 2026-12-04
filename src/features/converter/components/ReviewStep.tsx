"use client";

import styled from "styled-components";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardActions, CardDescription, CardTitle } from "@/components/ui/Card";
import type { MatchStatus, PlatformTrack } from "@/types/match";
import type { ReviewItem } from "../types";
import { PlaylistForm, type PlaylistFormValues } from "./PlaylistForm";
import { ReviewRow } from "./ReviewRow";

type ReviewStepProps = {
  items: ReviewItem[];
  defaultPlaylistName: string;
  isCreating: boolean;
  error: string | null;
  onSelectTrack: (index: number, track: PlatformTrack) => void;
  onToggleIncluded: (index: number, included: boolean) => void;
  onCreatePlaylist: (values: PlaylistFormValues) => void;
  onRestart: () => void;
};

const countByStatus = (items: ReviewItem[], status: MatchStatus) =>
  items.filter((item) => item.result.status === status).length;

export const ReviewStep = ({
  items,
  defaultPlaylistName,
  isCreating,
  error,
  onSelectTrack,
  onToggleIncluded,
  onCreatePlaylist,
  onRestart,
}: ReviewStepProps) => {
  const includedCount = items.filter((item) => item.included && item.selected).length;

  return (
    <Card aria-labelledby="review-title">
      <CardTitle id="review-title">Revise as faixas</CardTitle>
      <CardDescription>
        {countByStatus(items, "matched")} encontradas, {countByStatus(items, "low_confidence")} para conferir e{" "}
        {countByStatus(items, "not_found")} não encontradas. Faixas como edits, bootlegs e promos muitas vezes não
        existem no Spotify; use a busca manual ou desmarque-as.
      </CardDescription>

      <List aria-label="Correspondências no Spotify">
        {items.map((item, index) => (
          <ReviewRow
            key={`${item.result.source.position}-${index}`}
            item={item}
            onSelect={(track) => onSelectTrack(index, track)}
            onToggleIncluded={(included) => onToggleIncluded(index, included)}
          />
        ))}
      </List>

      {error && <Alert role="alert">{error}</Alert>}

      <PlaylistForm
        defaultName={defaultPlaylistName}
        trackCount={includedCount}
        isSubmitting={isCreating}
        onSubmit={onCreatePlaylist}
      />

      <CardActions>
        <Button type="button" $variant="ghost" onClick={onRestart} disabled={isCreating}>
          Começar de novo
        </Button>
      </CardActions>
    </Card>
  );
};

const List = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
`;
