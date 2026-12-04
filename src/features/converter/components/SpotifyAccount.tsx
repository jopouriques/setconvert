"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";

export const SpotifyAccount = () => {
  const { data: session, status } = useSession();

  if (status === "loading") return <Status aria-live="polite">Verificando sessão...</Status>;

  if (status !== "authenticated" || session.error) {
    return (
      <Button type="button" $size="sm" $variant="secondary" onClick={() => signIn("spotify")}>
        {session?.error ? "Reconectar Spotify" : "Conectar Spotify"}
      </Button>
    );
  }

  return (
    <Wrapper>
      <Status>
        Conectado como <strong>{session.user?.name ?? "usuário Spotify"}</strong>
      </Status>
      <Button type="button" $size="sm" $variant="ghost" onClick={() => signOut()}>
        Sair
      </Button>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const Status = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9rem;
`;
