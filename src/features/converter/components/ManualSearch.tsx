"use client";

import { useId, useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import type { PlatformTrack } from "@/types/match";
import { searchTracks } from "../services/converterApi";
import { PlatformTrackInfo } from "./PlatformTrackInfo";

type ManualSearchProps = {
  initialQuery: string;
  onSelect: (track: PlatformTrack) => void;
  onClose: () => void;
};

export const ManualSearch = ({ initialQuery, onSelect, onClose }: ManualSearchProps) => {
  const inputId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<PlatformTrack[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setError(null);
    try {
      const response = await searchTracks(trimmed);
      setResults(response.tracks);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Erro na busca.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Wrapper>
      <Form onSubmit={handleSubmit} role="search">
        <label htmlFor={inputId} className="visually-hidden">
          Buscar faixa no Spotify
        </label>
        <Input id={inputId} value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
        <Button type="submit" $size="sm" disabled={isLoading}>
          {isLoading ? "Buscando..." : "Buscar"}
        </Button>
        <Button type="button" $size="sm" $variant="ghost" onClick={onClose}>
          Fechar
        </Button>
      </Form>

      <div aria-live="polite">
        {error && <Message>{error}</Message>}
        {results?.length === 0 && <Message>Nenhum resultado.</Message>}
      </div>

      {results && results.length > 0 && (
        <Results>
          {results.map((track) => (
            <ResultItem key={track.id}>
              <PlatformTrackInfo track={track} />
              <Button type="button" $size="sm" $variant="secondary" onClick={() => onSelect(track)}>
                Usar esta
              </Button>
            </ResultItem>
          ))}
        </Results>
      )}
    </Wrapper>
  );
};

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(3)};
  padding: ${({ theme }) => theme.spacing(3)};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border-radius: ${({ theme }) => theme.radii.md};
`;

const Form = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  padding: ${({ theme }) => `${theme.spacing(1.5)} ${theme.spacing(3)}`};
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
`;

const Message = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9rem;
`;

const Results = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const ResultItem = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing(3)};
`;
