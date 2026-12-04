"use client";

import { useId, useState, type ChangeEvent } from "react";
import styled from "styled-components";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { MatchStatus, PlatformTrack } from "@/types/match";
import type { ReviewItem } from "../types";
import { ManualSearch } from "./ManualSearch";
import { PlatformTrackInfo } from "./PlatformTrackInfo";

type ReviewRowProps = {
  item: ReviewItem;
  onSelect: (track: PlatformTrack) => void;
  onToggleIncluded: (included: boolean) => void;
};

const STATUS_LABELS: Record<MatchStatus, { label: string; tone: BadgeTone }> = {
  matched: { label: "Encontrada", tone: "success" },
  low_confidence: { label: "Conferir", tone: "warning" },
  not_found: { label: "Não encontrada", tone: "danger" },
};

const MANUAL_LABEL = { label: "Escolha manual", tone: "neutral" } as const;

export const ReviewRow = ({ item, onSelect, onToggleIncluded }: ReviewRowProps) => {
  const checkboxId = useId();
  const selectId = useId();
  const [isSearching, setIsSearching] = useState(false);
  const { result, selected, included } = item;
  const { source, candidates } = result;

  const isManualChoice = selected !== null && selected.id !== result.selected?.id;
  const status = isManualChoice ? MANUAL_LABEL : STATUS_LABELS[result.status];
  const sourceLabel = `${source.artist} - ${source.title}${source.mix ? ` (${source.mix})` : ""}`;
  const isSelectedInCandidates = selected !== null && candidates.some((candidate) => candidate.track.id === selected.id);

  const handleCandidateChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const candidate = candidates.find((entry) => entry.track.id === event.target.value);
    if (candidate) onSelect(candidate.track);
  };

  const handleManualSelect = (track: PlatformTrack) => {
    onSelect(track);
    setIsSearching(false);
  };

  return (
    <Row $isExcluded={!included}>
      <Header>
        <Checkbox
          id={checkboxId}
          type="checkbox"
          checked={included}
          disabled={selected === null}
          onChange={(event) => onToggleIncluded(event.target.checked)}
        />
        <SourceLabel htmlFor={checkboxId}>
          <Position>{source.position}.</Position> {sourceLabel}
        </SourceLabel>
        <Badge $tone={status.tone}>{status.label}</Badge>
      </Header>

      <Body>
        {selected ? <PlatformTrackInfo track={selected} /> : <Empty>Nenhuma faixa selecionada no Spotify.</Empty>}

        <Controls>
          {candidates.length > 1 && (
            <>
              <label htmlFor={selectId} className="visually-hidden">
                Outras opções para {sourceLabel}
              </label>
              <Select id={selectId} value={isSelectedInCandidates ? selected.id : ""} onChange={handleCandidateChange}>
                {!isSelectedInCandidates && <option value="">Outras opções...</option>}
                {candidates.map((candidate) => (
                  <option key={candidate.track.id} value={candidate.track.id}>
                    {candidate.track.title} — {candidate.track.artists.join(", ")} ({Math.round(candidate.score * 100)}%)
                  </option>
                ))}
              </Select>
            </>
          )}
          <Button
            type="button"
            $size="sm"
            $variant="secondary"
            aria-expanded={isSearching}
            onClick={() => setIsSearching((current) => !current)}
          >
            Buscar manualmente
          </Button>
        </Controls>
      </Body>

      {isSearching && (
        <ManualSearch
          initialQuery={`${source.artist} ${source.title}`}
          onSelect={handleManualSelect}
          onClose={() => setIsSearching(false)}
        />
      )}
    </Row>
  );
};

type RowStyleProps = {
  $isExcluded: boolean;
};

const Row = styled.li<RowStyleProps>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(3)};
  padding: ${({ theme }) => theme.spacing(4)};
  opacity: ${({ $isExcluded }) => ($isExcluded ? 0.55 : 1)};

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(3)};
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  accent-color: ${({ theme }) => theme.colors.primary};
  flex-shrink: 0;
`;

const SourceLabel = styled.label`
  flex: 1;
  min-width: 0;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
`;

const Position = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-family: ${({ theme }) => theme.fonts.mono};
`;

const Body = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing(3)};
  padding-left: ${({ theme }) => theme.spacing(7.5)};
`;

const Empty = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9rem;
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing(2)};
  align-items: center;
`;

const Select = styled.select`
  max-width: 320px;
  padding: ${({ theme }) => `${theme.spacing(1)} ${theme.spacing(2)}`};
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  font-size: 0.85rem;
`;
