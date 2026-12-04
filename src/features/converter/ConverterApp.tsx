"use client";

import dynamic from "next/dynamic";
import styled from "styled-components";

// Rendered only in the browser because the flow restores state from sessionStorage after the Spotify redirect.
const SetConverter = dynamic(() => import("./SetConverter").then((module) => module.SetConverter), {
  ssr: false,
  loading: () => <Loading>Carregando...</Loading>,
});

export const ConverterApp = () => <SetConverter />;

const Loading = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
`;
