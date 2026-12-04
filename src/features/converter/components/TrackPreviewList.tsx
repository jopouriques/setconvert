"use client";

import styled from "styled-components";
import { formatDuration } from "@/lib/format";
import type { Track } from "@/types/track";

type TrackPreviewListProps = {
  tracks: Track[];
};

export const TrackPreviewList = ({ tracks }: TrackPreviewListProps) => (
  <List aria-label="Faixas encontradas no arquivo">
    {tracks.map((track) => (
      <Item key={track.position}>
        <Position>{track.position}</Position>
        <Info>
          <Title>
            {track.title}
            {track.mix && <Mix> ({track.mix})</Mix>}
          </Title>
          <Artist>{track.artist}</Artist>
        </Info>
        <Meta>
          {[track.bpm && `${Math.round(track.bpm)} BPM`, track.key, track.durationMs && formatDuration(track.durationMs)]
            .filter(Boolean)
            .join(" · ")}
        </Meta>
      </Item>
    ))}
  </List>
);

const List = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 420px;
  overflow-y: auto;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
`;

const Item = styled.li`
  display: grid;
  grid-template-columns: 2.5rem 1fr auto;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(3)};
  padding: ${({ theme }) => `${theme.spacing(2.5)} ${theme.spacing(4)}`};

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

const Position = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.85rem;
`;

const Info = styled.div`
  min-width: 0;
`;

const Title = styled.div`
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Mix = styled.span`
  font-weight: 400;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Artist = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9rem;
`;

const Meta = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8rem;
  white-space: nowrap;
`;
