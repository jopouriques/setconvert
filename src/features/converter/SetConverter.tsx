"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import styled from "styled-components";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardActions, CardDescription, CardTitle } from "@/components/ui/Card";
import { pluralize, removeFileExtension } from "@/lib/format";
import type { CreatePlaylistResponse } from "@/types/api";
import type { PlatformTrack } from "@/types/match";
import type { SourceFormat } from "@/types/track";
import { FileDropzone } from "./components/FileDropzone";
import { MatchingProgressBar } from "./components/MatchingProgressBar";
import { PlaylistCreated } from "./components/PlaylistCreated";
import type { PlaylistFormValues } from "./components/PlaylistForm";
import { ReviewStep } from "./components/ReviewStep";
import { TrackPreviewList } from "./components/TrackPreviewList";
import { useMatching } from "./hooks/useMatching";
import { createPlaylist, parseSetlist } from "./services/converterApi";
import { loadStoredSetlist, storeSetlist } from "./storage";
import type { LoadedSetlist, ReviewItem } from "./types";

const FORMAT_LABELS: Record<SourceFormat, string> = {
  rekordbox: "rekordbox",
  virtualdj: "VirtualDJ",
  generic: "lista genérica",
};

const getErrorMessage = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

export const SetConverter = () => {
  const { data: session, status: sessionStatus } = useSession();
  const [setlist, setSetlist] = useState<LoadedSetlist | null>(loadStoredSetlist);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [reviewItems, setReviewItems] = useState<ReviewItem[] | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdPlaylist, setCreatedPlaylist] = useState<CreatePlaylistResponse | null>(null);
  const matching = useMatching(setReviewItems);

  const isAuthenticated = sessionStatus === "authenticated" && !session.error;

  const updateSetlist = (next: LoadedSetlist | null) => {
    setSetlist(next);
    storeSetlist(next);
  };

  const handleFileSelected = async (file: File) => {
    setIsParsing(true);
    setParseError(null);
    try {
      const parsed = await parseSetlist(file);
      updateSetlist({ ...parsed, fileName: file.name });
    } catch (error) {
      setParseError(getErrorMessage(error, "Não foi possível ler o arquivo."));
    } finally {
      setIsParsing(false);
    }
  };

  const handleConnect = () => signIn("spotify");

  const handleStartMatching = () => {
    if (setlist) matching.start(setlist.tracks);
  };

  const handleRestart = () => {
    matching.cancel();
    updateSetlist(null);
    setReviewItems(null);
    setCreatedPlaylist(null);
    setCreateError(null);
    setParseError(null);
  };

  const updateReviewItem = (index: number, update: (item: ReviewItem) => ReviewItem) =>
    setReviewItems((items) => items?.map((item, itemIndex) => (itemIndex === index ? update(item) : item)) ?? null);

  const handleSelectTrack = (index: number, track: PlatformTrack) =>
    updateReviewItem(index, (item) => ({ ...item, selected: track, included: true }));

  const handleToggleIncluded = (index: number, included: boolean) =>
    updateReviewItem(index, (item) => ({ ...item, included: included && item.selected !== null }));

  const handleCreatePlaylist = async (values: PlaylistFormValues) => {
    if (!reviewItems) return;

    const trackUris = reviewItems.flatMap((item) => (item.included && item.selected ? [item.selected.uri] : []));
    setIsCreating(true);
    setCreateError(null);
    try {
      const playlist = await createPlaylist({
        name: values.name,
        description: values.description || undefined,
        isPublic: values.isPublic,
        trackUris,
      });
      setCreatedPlaylist(playlist);
      storeSetlist(null);
    } catch (error) {
      setCreateError(getErrorMessage(error, "Não foi possível criar a playlist."));
    } finally {
      setIsCreating(false);
    }
  };

  if (createdPlaylist) return <PlaylistCreated playlist={createdPlaylist} onRestart={handleRestart} />;

  if (setlist && reviewItems) {
    return (
      <ReviewStep
        items={reviewItems}
        defaultPlaylistName={removeFileExtension(setlist.fileName)}
        isCreating={isCreating}
        error={createError}
        onSelectTrack={handleSelectTrack}
        onToggleIncluded={handleToggleIncluded}
        onCreatePlaylist={handleCreatePlaylist}
        onRestart={handleRestart}
      />
    );
  }

  if (!setlist) {
    return (
      <Stack>
        <FileDropzone isLoading={isParsing} onFileSelected={handleFileSelected} />
        {parseError && <Alert role="alert">{parseError}</Alert>}
      </Stack>
    );
  }

  return (
    <Card aria-labelledby="preview-title">
      <CardTitle id="preview-title">{setlist.fileName}</CardTitle>
      <CardDescription>
        {pluralize(setlist.tracks.length, "faixa encontrada", "faixas encontradas")} · formato{" "}
        {FORMAT_LABELS[setlist.format]}
      </CardDescription>

      <TrackPreviewList tracks={setlist.tracks} />

      {matching.progress && <MatchingProgressBar progress={matching.progress} />}
      {matching.error && (
        <Alert role="alert">
          {matching.error}
          {matching.isUnauthorized && " Clique em Conectar Spotify para entrar novamente."}
        </Alert>
      )}

      <CardActions>
        {isAuthenticated && !matching.isUnauthorized ? (
          <Button type="button" onClick={handleStartMatching} disabled={matching.isMatching}>
            {matching.isMatching ? "Buscando..." : "Buscar faixas no Spotify"}
          </Button>
        ) : (
          <Button type="button" onClick={handleConnect} disabled={sessionStatus === "loading"}>
            Conectar Spotify para continuar
          </Button>
        )}
        <Button type="button" $variant="ghost" onClick={handleRestart}>
          {matching.isMatching ? "Cancelar" : "Trocar arquivo"}
        </Button>
      </CardActions>
    </Card>
  );
};

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
`;
