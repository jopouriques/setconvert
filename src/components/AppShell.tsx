"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { SpotifyAccount } from "@/features/converter/components/SpotifyAccount";

type AppShellProps = {
  children: ReactNode;
};

export const AppShell = ({ children }: AppShellProps) => (
  <Page>
    <Header>
      <Brand>
        Set<BrandAccent>Convert</BrandAccent>
      </Brand>
      <SpotifyAccount />
    </Header>
    <Main>
      <Intro>
        <Heading>Do seu set para uma playlist</Heading>
        <Lead>
          Envie o .txt exportado do rekordbox, VirtualDJ ou uma lista simples. A gente encontra as faixas no Spotify, você
          revisa e a playlist é criada na sua conta.
        </Lead>
      </Intro>
      {children}
    </Main>
  </Page>
);

const Page = styled.div`
  max-width: 960px;
  margin: 0 auto;
  padding: ${({ theme }) => `${theme.spacing(6)} ${theme.spacing(5)} ${theme.spacing(16)}`};
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing(4)};
  margin-bottom: ${({ theme }) => theme.spacing(10)};
`;

const Brand = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

const BrandAccent = styled.span`
  color: ${({ theme }) => theme.colors.primary};
`;

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(6)};
`;

const Intro = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const Heading = styled.h1`
  margin: 0;
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  letter-spacing: -0.03em;
`;

const Lead = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  max-width: 640px;
`;
