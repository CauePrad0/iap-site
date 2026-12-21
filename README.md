# Instituição Ana Prado — site

Site da **Instituição Ana Prado (IAP)**, obra social de Pau Amarelo (PE), em homenagem a Ana Prado (1951–2025).
Idiomas: português (padrão), espanhol e inglês.

> Termos da casa, em todos os idiomas: sempre **Instituição** e sempre **contribuir / contribuição**.

## Arquitetura

Monorepo com npm workspaces, organizado em **Clean Architecture**:

```
packages/shared/        Contrato comum: tipos, limites e validação (zod) usados pelo site E pela API
apps/api/               Backend Node.js + TypeScript (Express)
  src/domain/             Entidades (Testimonial, Admin), erros e portas (interfaces de repositório/serviços)
  src/application/        Casos de uso: SubmitTestimonial, ListPublicTestimonials, ModerateTestimonial,
                          DeleteTestimonial, AuthenticateAdmin, EnsureAdmin...
  src/infrastructure/     Implementações: memória, Postgres (+ migrations), scrypt, token HMAC, config
  src/interfaces/http/    Express: rotas, controllers, middlewares (auth, rate limit, erros)
  src/main.ts             Composition root (liga tudo)
  migrations/*.sql        Banco de dados (aplicado automaticamente ao iniciar)
  tests/                  Testes (vitest + supertest)
apps/web/               Frontend React + TypeScript + Vite + Tailwind
  src/domain/             Tipos e portas (TestimonialGateway, AdminGateway)
  src/application/        Casos de uso (conteúdo, envio/moderação de depoimentos)
  src/infrastructure/     Cliente HTTP da API, i18n (traduções)
  src/presentation/       Páginas, componentes, ícones animados, movimento, efeitos, estilos
  src/config/site.ts      ← configuração editável
  src/content/            ← textos e obras editáveis
```

As dependências apontam sempre para dentro: `presentation → application → domain` e `infrastructure → domain`.
Trocar o banco (memória ↔ Postgres) ou o transporte (HTTP) não muda nenhum caso de uso.

### Visual: identidade "Colo de vó"
Acolhedora, de confiança e cheia de cuidado, como a casa de Ana Prado:
- **Tipografia**: Fraunces bem macia nos títulos, Nunito (redonda e fácil de ler) no texto e Caveat, uma letra à mão, nos destaques, como um bilhete dela.
- **Cores**: creme `#FBF6EC`, pêssego `#F8DFCB`, sálvia `#5C7550`, verde-folha `#3E5535`, dourado `#D2AB6B` e terracota `#C7714A`.
- **Formas**: tudo arredondado (botões em pílula, cartões macios, foto numa moldura orgânica), rabiscos feitos à mão (coração, folhinha, sublinhado) que se desenham ao aparecer.
- **Gradiente animado com grão** (`effects/Grainient.tsx`, WebGL) em tons de sol e de folha, nas chamadas e no rodapé.
- **Movimento calmo** com [motion](https://motion.dev): títulos que surgem palavra por palavra, conteúdo que aparece ao rolar, transição suave entre páginas (`presentation/motion/`).
- **Ícones animados** no estilo dos *animated state icons* do 21st.dev (`presentation/icons/`).
- Desempenho: só `transform`/`opacity` são animados; o gradiente roda em meia resolução e pausa fora da tela.
- Acessibilidade: respeita "reduzir movimento" e "aumentar contraste"; leitores de tela recebem os títulos inteiros.

---

## 1. Rodar localmente

### Com Docker (recomendado)

```bash
docker compose up
```

- Site: **http://localhost:5173** · API: **http://localhost:3000/api/health**
- Sem configurar nada, a API usa **dados em memória** (depoimentos de exemplo; somem ao reiniciar).
- Admin de desenvolvimento em **/admin**: `admin@iap.local` / `admin12345`.

| Ação | Comando |
|---|---|
| Subir em segundo plano | `docker compose up -d` |
| Parar | `docker compose down` |
| Ver logs | `docker compose logs -f api web` |
| Rebuild (mudou `package.json`) | `docker compose down -v && docker compose up --build` |
| Com Postgres local | `DATA_DRIVER=postgres` no `.env` e `docker compose --profile db up` |
| Versão final (como em produção) | `docker compose --profile prod up --build app` → **http://localhost:8080** |
| Porta ocupada? | defina `WEB_PORT`, `API_PORT`, `DB_PORT` ou `PROD_PORT` no `.env` |

O código fica montado nos containers: salvar um arquivo atualiza a página (site) ou reinicia a API.
Os `node_modules` dos containers ficam em volumes separados, sem conflitar com os do seu sistema.

### Sem Docker
Requer Node.js 22+.

```bash
npm install
npm run dev          # API (porta 3000) + site (porta 5173)
npm test             # testes da API
npm run typecheck    # checagem de tipos de tudo
npm run build        # gera apps/web/dist e apps/api/dist
npm start            # roda a API compilada (defina WEB_DIST=apps/web/dist para servir o site junto)
```

---

## 2. Onde editar cada coisa

| O quê | Arquivo |
|---|---|
| E-mail de contato, Pix, Zelle, redes sociais, **foto de fundo** | `apps/web/src/config/site.ts` |
| Texto da Inicial e da Nossa História (por idioma) | `apps/web/src/content/pt.json`, `es.json`, `en.json` |
| Obras (cartões da página Obras) | `apps/web/src/content/works.json` |
| Textos da interface (menus, botões, formulários) | `apps/web/src/infrastructure/i18n/locales/*.json` |
| Fotos e imagens | `apps/web/public/images/` |

**Ainda falta preencher** em `site.ts`: `zelle.bank` e as redes sociais. Campo vazio (`''`) fica escondido no site. Sem `contactEmail`, também somem o contato do rodapé, a chamada para voluntários (Obras) e a de itens e serviços (Contribuir).

### Foto de fundo (qualidade máxima)
A foto é servida **exatamente como o arquivo original**, sem recompressão, sem filtro e sem véu por cima. Para trocar:
1. Coloque a imagem em `apps/web/public/images/` (de preferência com **2560 px ou mais** de largura, para ficar nítida em telas grandes).
2. Em `site.ts → backgroundImage`, ajuste `src`, `width`, `height` e `focus` (o ponto da foto que fica visível no celular, ex.: `'35% 60%'`).
3. Atualize também o `preload` em `apps/web/index.html`.

### Nossa História
Cada item de `"sections"` é um bloco com título, parágrafos e (opcional) foto:
```json
{ "title": "Como tudo começou", "paragraphs": ["…", "…"],
  "image": { "src": "/images/historia/foto1.jpg", "alt": "Descrição da foto", "caption": "Legenda" } }
```

### Nova obra
Em `apps/web/src/content/works.json`, copie um bloco (há um modelo com `"hidden": true`):
```json
{ "id": "biblioteca", "icon": "book", "image": "/images/obras/biblioteca.jpg", "hidden": false,
  "pt": { "title": "Biblioteca", "summary": "…", "details": ["…"], "facts": ["Quando: …"] },
  "es": { … }, "en": { … } }
```
Fotos: preencha `photos` como na obra "Distribuição de alimentos" (`src`, versão leve `small` com 640 px de largura se deitada ou 480 px se em pé, `width`, `height`, `alt` e `caption` nos 3 idiomas). Elas aparecem num carrossel automático, em quadro quadrado: `focus` escolhe a parte da foto que fica visível (ex.: `"50% 20%"` mostra mais o topo). Publique só com autorização de quem aparece.

Ícones: `basket`, `cookie`, `book`, `hands`, `heart`. Sem tradução, aparece o texto em português.

---

## 3. Depoimentos e administração

- Envio público → status **pendente**. Só depoimentos **aprovados** aparecem no site.
- Quem envia pode marcar **"Enviar como anônimo"**: o nome não é pedido nem guardado, e o depoimento aparece como "Anônimo". Ao enviar, a pessoa concorda com a publicação depois da revisão (aviso no formulário).
- **Tradução automática (DeepL):** ao aprovar, o depoimento é traduzido para os outros dois idiomas e a tradução fica guardada no banco. O site mostra o texto no idioma escolhido pelo visitante, com o botão "Ver original". O texto original nunca muda.
  - Crie uma conta gratuita da API em https://www.deepl.com/pro-api (500 mil caracteres/mês) e coloque a chave em `DEEPL_API_KEY`.
  - Ao iniciar, a API também traduz os depoimentos aprovados que ainda não têm tradução.
  - Sem chave, ou se o DeepL falhar, cada depoimento aparece no idioma original (a aprovação funciona normalmente).
- Validação igual no site e na API (`packages/shared`), e limites também no banco.
- Anti-spam: campo invisível (honeypot), tempo mínimo de preenchimento, 5 envios / 15 min por IP.
- Login do /admin: senha com scrypt, sessão em cookie `httpOnly` + `SameSite=Strict` (e `Secure` em produção), 10 tentativas / 15 min por IP.

### API
| Método | Rota | Acesso |
|---|---|---|
| GET | `/api/health` | público |
| GET | `/api/testimonials` | público (só aprovados) |
| POST | `/api/testimonials` | público (vira pendente) |
| POST / GET / DELETE | `/api/admin/session` | login / quem sou eu / sair |
| POST | `/api/admin/password` `{ "currentPassword", "newPassword" }` | admin (troca a própria senha) |
| GET | `/api/admin/testimonials?status=pending` | admin |
| PATCH | `/api/admin/testimonials/:id` `{ "status": "approved" \| "rejected" }` | admin |
| DELETE | `/api/admin/testimonials/:id` | admin |
| POST | `/api/contributors` | público (cadastro de lembretes) |
| POST | `/api/contributors/unsubscribe` `{ "id", "token" }` | público (link assinado do lembrete) |
| GET | `/api/admin/contributors` | admin |
| POST | `/api/admin/contributors/:id/reminded` | admin (lembrete enviado à mão) |
| DELETE | `/api/admin/contributors/:id` | admin |

### Banco de dados
`DATA_DRIVER=memory` (padrão) ou `DATA_DRIVER=postgres` + `DATABASE_URL`.
As tabelas são criadas automaticamente pelas migrations de `apps/api/migrations/` ao iniciar a API.

**Postgres grátis na nuvem (Supabase):** crie o projeto → *Project Settings → Database → Connection string* (URI, “Session pooler”) → use em `DATABASE_URL` com `DATABASE_SSL=true`. O RLS fica ativado sem políticas, então a API pública automática do Supabase não expõe nada; só o servidor Node acessa o banco.

### Criar administradores
- Pelo `.env`: `ADMIN_EMAIL` e `ADMIN_PASSWORD` (criado ao iniciar a API, se ainda não existir).
- Pelo terminal (Postgres), cria ou troca a senha:
  ```bash
  npm run create-admin -- coordenacao@exemplo.org "uma-senha-forte"
  # no Docker:
  docker compose exec api npm run create-admin --workspace @iap/api -- coordenacao@exemplo.org "uma-senha-forte"
  ```

### Convidar administradores (senha provisória)
A pessoa recebe uma senha provisória e, no primeiro acesso ao **/admin**, é obrigada a criar a própria senha (mínimo de 10 caracteres). Até trocar, a API não libera a moderação (responde `403 password_change_required`).
- Pelo `.env` (criados ao iniciar a API, se ainda não existirem):
  ```
  ADMIN_INVITES=pessoa1@iaprado.org,pessoa2@iaprado.org
  ADMIN_INVITE_PASSWORD=uma-senha-provisoria
  ```
- Ou pelo terminal (Postgres); quem já existe não é alterado:
  ```bash
  npm run create-admin -- --provisoria "uma-senha-provisoria" pessoa1@iaprado.org pessoa2@iaprado.org
  ```
Quem já criou a própria senha não é afetado se a senha provisória mudar depois. Envie a senha provisória para cada pessoa por um canal privado.

---

## 4. Contribuidores recorrentes (lembretes)

Na página **Contribuir**, a pessoa se cadastra para ser lembrada de contribuir: escolhe o **valor** (R$ pelo Pix ou US$ pelo Zelle), a **data do primeiro lembrete**, **de quanto em quanto tempo** (todo mês, a cada 2, 3 ou 6 meses, ou uma vez por ano) e **por onde quer receber**: WhatsApp ou e-mail.

- **Nada é cobrado.** O lembrete só traz o valor escolhido e os dados do Pix ou do Zelle (no idioma que a pessoa usou no site).
- Os lembretes saem a partir das 9h (horário de Pernambuco, `REMINDER_HOUR`) no dia marcado. Os próximos caem no mesmo dia do mês (dia 31 vira o último dia em meses mais curtos).
- Cada lembrete tem um link **"parar de receber"** (assinado, só funciona para aquele cadastro). Ao confirmar, o cadastro é **apagado**.
- Só o contato do canal escolhido é guardado, e só os administradores veem a lista (**/admin → Contribuidores**).
- Anti-spam igual ao dos depoimentos (honeypot, tempo mínimo, 5 cadastros / 15 min por IP) e consentimento obrigatório.
- Os dados do Pix e do Zelle que vão no lembrete ficam em `apps/api/src/application/reminders/message.ts`. Mudou em `apps/web/src/config/site.ts`? Mude lá também.

### Envio por e-mail (SMTP)
Funciona com qualquer serviço SMTP. Sugestões: **Resend** ou **Brevo** (planos gratuitos, depois de verificar o domínio iaprado.org) ou uma conta Gmail/Google Workspace da Instituição (com senha de app).
```
SMTP_HOST=smtp.resend.com
SMTP_PORT=587               # 465 também funciona
SMTP_USER=resend
SMTP_PASS=...               # chave/senha do serviço
MAIL_FROM=Instituição Ana Prado <contato@iaprado.org>
```

### Envio por WhatsApp (API oficial da Meta)
Exige uma conta **WhatsApp Business Platform** (Meta Business verificada, um número só para isso) e um **modelo de mensagem aprovado**, porque a Meta só deixa empresas iniciarem conversa com modelos. A Meta cobra por mensagem.
1. Em *WhatsApp Manager → Modelos*, crie o modelo `lembrete_contribuicao` (categoria *Utilidade*) nos idiomas **Português (BR)**, **Espanhol** e **Inglês (EUA)**, com 4 variáveis. Exemplo em português:
   > Olá, {{1}}! Chegou o dia da sua contribuição {{3}} de {{2}} para a Instituição Ana Prado. Pix (CNPJ) 05.564.028/0001-75 · Banco do Brasil. Obrigado por caminhar com a gente! Para parar de receber: {{4}}
2. Cadastre:
   ```
   WHATSAPP_TOKEN=...              # token permanente (usuário do sistema)
   WHATSAPP_PHONE_NUMBER_ID=...    # ID do número remetente
   WHATSAPP_TEMPLATE=lembrete_contribuicao
   ```

### Sem configurar o envio
Funciona do mesmo jeito: em produção, os lembretes do dia ficam **destacados no /admin → Contribuidores**, com os botões **"Enviar no WhatsApp"** / **"Enviar e-mail"** (abrem a conversa com o texto pronto) e **"Marcar como enviado"**. Em desenvolvimento, os lembretes aparecem no terminal da API.

> **Hospedagem que "dorme"** (ex.: plano gratuito do Render): enquanto o servidor dorme, nenhum lembrete sai. Use um plano que fique sempre ligado ou um serviço gratuito como o cron-job.org chamando `https://iaprado.org/api/health` a cada 15 minutos.

---

## 5. Deploy

O `Dockerfile.prod` gera **um único servidor Node** que entrega o site e a API (sem servidor extra).

Variáveis obrigatórias em produção:
```
DATA_DRIVER=postgres
DATABASE_URL=...            # ex.: Supabase (grátis)
DATABASE_SSL=true
SESSION_SECRET=...          # openssl rand -hex 32
ADMIN_EMAIL=... / ADMIN_PASSWORD=...   # primeiro administrador
ADMIN_INVITES=... / ADMIN_INVITE_PASSWORD=...   # convidados (opcional)
DEEPL_API_KEY=...           # tradução automática dos depoimentos (opcional)
SMTP_HOST=... / SMTP_USER=... / SMTP_PASS=... / MAIL_FROM=...   # lembretes por e-mail (opcional)
WHATSAPP_TOKEN=... / WHATSAPP_PHONE_NUMBER_ID=...                # lembretes por WhatsApp (opcional)
SITE_URL=https://iaprado.org          # também como build arg (e nos links dos lembretes)
```

Opções de hospedagem de baixo custo: **Render** (Web Service com Docker, plano gratuito — "dorme" sem acesso e acorda em ~30 s), **Fly.io**, **Railway** ou **Koyeb**. Aponte para o repositório, escolha `Dockerfile.prod`, porta `3000` e cadastre as variáveis acima. Health check: `/api/health`.

### Segurança antes de publicar
- **Segredos só nas variáveis da hospedagem**, nunca no código: `.env` e `.env.*` são ignorados pelo git e pelo Docker. A chave do DeepL, a senha do SMTP, o token do WhatsApp e o `SESSION_SECRET` ficam só no servidor e nunca vão para o site.
- O `SESSION_SECRET` também assina os links "parar de receber" dos lembretes: se ele for trocado, os links de lembretes antigos deixam de funcionar (os novos lembretes já saem com links válidos).
- `SESSION_SECRET` com pelo menos 32 caracteres (`openssl rand -hex 32`). Em produção a API **se recusa a iniciar** com um segredo vazio, curto ou de exemplo.
- Senhas de administrador com pelo menos 10 caracteres.
- **Senha provisória dos convites:** todos os convidados recebem a mesma. Assim que todos criarem a própria senha, apague `ADMIN_INVITES` e `ADMIN_INVITE_PASSWORD` da hospedagem.
- `TRUST_PROXY` = número de proxies na frente da API (1 no Render/Fly/Railway). Errado, o limite de tentativas de login pode ser contornado.
- Use HTTPS (as hospedagens acima já dão). O cookie de login só funciona com HTTPS em produção.
