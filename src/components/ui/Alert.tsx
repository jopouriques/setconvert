"use client";

import styled from "styled-components";

type AlertStyleProps = {
  $tone?: "danger" | "warning";
};

export const Alert = styled.div<AlertStyleProps>`
  border: 1px solid ${({ theme, $tone = "danger" }) => theme.colors[$tone]};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => `${theme.spacing(3)} ${theme.spacing(4)}`};
`;
