# SetConvert

Transforma o setlist exportado de softwares de DJ em uma playlist no Spotify.

Fluxo: upload do `.txt` → detecção do formato → busca de cada faixa no Spotify → revisão (trocar, buscar manualmente, remover) → criação da playlist na conta do usuário.

## Formatos suportados

| Origem | Como exportar | Observações |
| --- | --- | --- |
| rekordbox | Playlist → botão direito → "Exportar playlist para arquivo (.txt)" | UTF-16 com colunas separadas por tab; colunas lidas pelo nome do cabeçalho (inclusive em português) |
| VirtualDJ | Arquivo de histórico / tracklist | Linhas `HH:MM : Artista - Título` |
| Genérico | Qualquer `.txt` | Uma faixa por linha `Artista - Título`; numeração e timestamps no início são ignorados |

## Configuração

1. Crie um app em <https://developer.spotify.com/dashboard> e cadastre a Redirect URI
   `http://127.0.0.1:3000/api/auth/callback/spotify`.
2. Enquanto o app estiver em *Development Mode*, adicione as contas que vão usar o SetConvert em **User Management**.
3. Copie `.env.example` para `.env.local` e preencha `AUTH_SECRET` (`npx auth secret`), `AUTH_SPOTIFY_ID` e `AUTH_SPOTIFY_SECRET`.
4. Rode:

```bash
npm install --legacy-peer-deps
npm run dev -- -H 127.0.0.1
```

Abra <http://127.0.0.1:3000> (não `localhost`: o Spotify não aceita `localhost` como Redirect URI).

## Scripts

- `npm run dev` / `npm run build` / `npm start`
- `npm test` — testes (Vitest) dos parsers, matching, cliente Spotify e validação
- `npm run lint` / `npm run typecheck`

## Estrutura

- `src/lib/parsers/` — decodificação de encoding, detecção e parsers por formato
- `src/lib/matching/` — normalização, score de similaridade e orquestração da busca
- `src/lib/platforms/` — interface `MusicPlatform` e implementação `spotify/`
- `src/app/api/` — route handlers (`parse`, `match`, `search`, `playlist`, `auth`)
- `src/features/converter/` — UI do fluxo (componentes, hook de matching, cliente da API)
- `tests/` — testes e arquivos de exemplo em `tests/fixtures/`

Para adicionar um formato, crie um `SetlistParser` em `src/lib/parsers/` e registre em `index.ts`. Para adicionar uma plataforma de destino, implemente `MusicPlatform`.
