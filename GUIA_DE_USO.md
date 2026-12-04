# Guia de uso — SetConvert

Este guia explica como transformar o setlist de um set de DJ em uma playlist no Spotify.

## O que o SetConvert faz

1. Você envia um arquivo `.txt` exportado do rekordbox, VirtualDJ ou uma lista simples.
2. A aplicação lê as faixas e mostra um preview.
3. Você conecta sua conta do Spotify.
4. Cada faixa é buscada no Spotify.
5. Você revisa os resultados (aceitar, trocar, buscar manualmente ou remover).
6. A playlist é criada na sua conta.

---

## Preparação (primeira vez)

### 1. Criar o app no Spotify

1. Acesse o [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
2. Crie um app.
3. Em **Redirect URIs**, cadastre exatamente:

   ```text
   http://127.0.0.1:3000/api/auth/callback/spotify
   ```

4. Copie o **Client ID** e o **Client Secret**.
5. Em **User Management**, adicione o e-mail da conta Spotify que vai usar o SetConvert (obrigatório enquanto o app estiver em *Development Mode*).

### 2. Configurar o projeto

Na pasta do projeto:

```bash
copy .env.example .env.local
```

Edite o `.env.local` e preencha:

| Variável | O que colocar |
| --- | --- |
| `AUTH_SECRET` | Gere com `npx auth secret` |
| `AUTH_SPOTIFY_ID` | Client ID do app Spotify |
| `AUTH_SPOTIFY_SECRET` | Client Secret do app Spotify |

Não defina `AUTH_URL` em desenvolvimento.

### 3. Subir a aplicação

```bash
npm install --legacy-peer-deps
npm run dev -- -H 127.0.0.1
```

Abra no navegador:

```text
http://127.0.0.1:3000
```

Importante: use `127.0.0.1`, não `localhost`. O Spotify não aceita `localhost` como Redirect URI.

---

## Como exportar o setlist

### rekordbox

1. Abra a playlist (ou a história do set).
2. Clique com o botão direito na playlist.
3. Escolha **Exportar playlist para arquivo (.txt)** (ou o equivalente no idioma da interface).
4. Salve o arquivo.

O SetConvert lê o cabeçalho das colunas automaticamente (incluindo títulos em português).

### VirtualDJ

Use o arquivo de histórico / tracklist do VirtualDJ, com linhas no formato:

```text
22:01 : Peggy Gou - (It Goes Like) Nanana (Edit)
```

### Lista genérica

Qualquer `.txt` com uma faixa por linha:

```text
Anyma - Eternity
Massano – The Feeling (Extended Mix)
```

Aceita também numeração e timestamps no início, por exemplo:

```text
01. Anyma - Eternity
[00:12:30] Keinemusik - Move
```

---

## Passo a passo no SetConvert

### 1. Enviar o arquivo

Na tela inicial, arraste o `.txt` para a área de upload ou clique para escolher o arquivo.

Se a leitura der certo, aparece:

- o nome do arquivo
- quantas faixas foram encontradas
- o formato detectado (rekordbox, VirtualDJ ou genérico)
- a lista com artista, título, mix, BPM, key e duração (quando existirem)

Se aparecer erro, confira se o arquivo é `.txt` e se as linhas estão no formato esperado.

### 2. Conectar o Spotify

Clique em **Conectar Spotify** (no topo ou no botão principal).

Autorize o app na tela do Spotify. Você volta automaticamente para o SetConvert; o arquivo carregado é mantido.

### 3. Buscar as faixas

Com a conta conectada, clique em **Buscar faixas no Spotify**.

A barra de progresso mostra quantas faixas já foram processadas. Em sets grandes isso pode levar alguns segundos.

### 4. Revisar os resultados

Cada faixa recebe um status:

| Status | Significado | O que fazer |
| --- | --- | --- |
| **Encontrada** | Match com boa confiança | Em geral, pode deixar como está |
| **Conferir** | Match possível, mas incerto (ex.: remix vs original) | Abra as opções ou busque manualmente |
| **Não encontrada** | Nada próximo no Spotify | Busque manualmente ou desmarque a faixa |
| **Escolha manual** | Você escolheu a faixa na busca | Mantém a seleção que você fez |

Ações disponíveis por faixa:

- **Checkbox** — inclui ou remove a faixa da playlist final
- **Lista de opções** — troca entre candidatas encontradas
- **Buscar manualmente** — digita um termo, vê resultados do Spotify e escolhe uma faixa

Dica: edits, bootlegs, promos e remixes raros muitas vezes não existem no Spotify. Desmarque essas faixas ou troque pela versão mais próxima.

### 5. Criar a playlist

No final da tela de revisão:

1. Ajuste o **nome** da playlist (o padrão é o nome do arquivo).
2. Opcionalmente preencha a **descrição**.
3. Marque **Playlist pública** só se quiser que ela seja pública (o padrão é privada).
4. Clique em **Criar playlist com X faixas**.

Quando terminar, aparece o link **Abrir no Spotify**.

---

## Problemas comuns

### “Conecte sua conta do Spotify para continuar”

Faça login de novo. Se o token expirou, use **Reconectar Spotify**.

### O Spotify recusa o login / redirect inválido

Confirme que:

- a Redirect URI no dashboard é exatamente `http://127.0.0.1:3000/api/auth/callback/spotify`
- você abriu o app em `http://127.0.0.1:3000`
- a conta está em **User Management** do app (Development Mode)

### Nenhuma faixa encontrada no arquivo

Verifique o formato do `.txt`. Para lista genérica, cada linha precisa ter `Artista - Título`.

### Muitas faixas “Não encontradas”

Isso é comum em sets de club. Use **Buscar manualmente** com o nome mais “comercial” da faixa, ou desmarque as que não existem no catálogo.

### Limite de requisições do Spotify

Espere alguns segundos e tente novamente. A aplicação já tenta novamente automaticamente quando o Spotify responde com rate limit.

---

## Limites atuais do MVP

- Destino: apenas Spotify
- Formatos de entrada: rekordbox `.txt`, VirtualDJ e lista genérica
- Sem histórico salvo no servidor (o progresso fica no navegador durante o fluxo)
- App Spotify em Development Mode só libera contas cadastradas manualmente
