"use client";

import Image from "next/image";
import styled from "styled-components";
import { formatDuration } from "@/lib/format";
import type { PlatformTrack } from "@/types/match";

type PlatformTrackInfoProps = {
  track: PlatformTrack;
};

export const PlatformTrackInfo = ({ track }: PlatformTrackInfoProps) => (
  <Wrapper>
    {track.imageUrl ? (
      <Artwork src={track.imageUrl} alt="" width={40} height={40} />
    ) : (
      <ArtworkPlaceholder aria-hidden="true" />
    )}
    <Info>
      <Title>
        {track.externalUrl ? (
          <a href={track.externalUrl} target="_blank" rel="noreferrer">
            {track.title}
          </a>
        ) : (
          track.title
        )}
      </Title>
      <Details>
        {[track.artists.join(", "), track.album, track.durationMs && formatDuration(track.durationMs)]
          .filter(Boolean)
          .join(" · ")}
      </Details>
    </Info>
  </Wrapper>
);

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(3)};
  min-width: 0;
`;

const Artwork = styled(Image)`
  border-radius: ${({ theme }) => theme.radii.sm};
  flex-shrink: 0;
`;

const ArtworkPlaceholder = styled.div`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  flex-shrink: 0;
`;

const Info = styled.div`
  min-width: 0;
`;

const Title = styled.div`
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  a {
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const Details = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
