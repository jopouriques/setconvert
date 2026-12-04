"use client";

import styled from "styled-components";

export type BadgeTone = "success" | "warning" | "danger" | "neutral";

type BadgeStyleProps = {
  $tone: BadgeTone;
};

export const Badge = styled.span<BadgeStyleProps>`
  display: inline-flex;
  align-items: center;
  padding: ${({ theme }) => `${theme.spacing(0.5)} ${theme.spacing(2.5)}`};
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme, $tone }) => ($tone === "neutral" ? theme.colors.textMuted : theme.colors[$tone])};
  border: 1px solid currentColor;
`;
