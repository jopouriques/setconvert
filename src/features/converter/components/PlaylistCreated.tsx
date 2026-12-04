"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Card, CardActions, CardDescription, CardTitle } from "@/components/ui/Card";
import { pluralize } from "@/lib/format";
import type { CreatePlaylistResponse } from "@/types/api";

type PlaylistCreatedProps = {
  playlist: CreatePlaylistResponse;
  onRestart: () => void;
};

export const PlaylistCreated = ({ playlist, onRestart }: PlaylistCreatedProps) => (
  <Card aria-labelledby="created-title" aria-live="polite">
    <CardTitle id="created-title">Playlist criada!</CardTitle>
    <CardDescription>
      {pluralize(playlist.trackCount, "faixa adicionada", "faixas adicionadas")} na sua conta do Spotify.
    </CardDescription>
    <CardActions>
      <OpenLink href={playlist.url} target="_blank" rel="noreferrer">
        Abrir no Spotify
      </OpenLink>
      <Button type="button" $variant="secondary" onClick={onRestart}>
        Converter outro set
      </Button>
    </CardActions>
  </Card>
);

const OpenLink = styled.a`
  display: inline-flex;
  align-items: center;
  padding: ${({ theme }) => `${theme.spacing(2.5)} ${theme.spacing(5)}`};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  font-weight: 600;
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.colors.primaryHover};
  }
`;
