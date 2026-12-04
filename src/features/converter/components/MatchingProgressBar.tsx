"use client";

import styled from "styled-components";
import type { MatchingProgress } from "../types";

type MatchingProgressBarProps = {
  progress: MatchingProgress;
};

export const MatchingProgressBar = ({ progress }: MatchingProgressBarProps) => {
  const percent = progress.total === 0 ? 0 : Math.round((progress.done / progress.total) * 100);

  return (
    <Wrapper>
      <Label id="matching-progress-label" aria-live="polite">
        Buscando faixas no Spotify... {progress.done} de {progress.total}
      </Label>
      <Track
        role="progressbar"
        aria-labelledby="matching-progress-label"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.done}
      >
        <Fill style={{ width: `${percent}%` }} />
      </Track>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const Label = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Track = styled.div`
  height: 8px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  overflow: hidden;
`;

const Fill = styled.div`
  height: 100%;
  background: ${({ theme }) => theme.colors.primary};
  transition: width 0.3s ease;
`;
