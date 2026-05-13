# ngInfiniteScroll — Diretrizes para Agentes

Este arquivo restringe o comportamento do Claude neste repositório. Leia-o no
início de cada sessão. Em caso de dúvida, **pergunte** — não infira a partir
do conhecimento prévio nem assuma convenções locais.

> Contexto: biblioteca AngularJS (`ng-infinite-scroll`) — diretiva que dispara
> uma expressão quando o final do elemento se aproxima do final da viewport.
> Fork da Buzzmonitor a partir de `LaercioSantana/ngInfiniteScroll`.
> O `upstream` (`LaercioSantana`) é somente leitura — nunca empurre para ele.

## Índice de documentação

- `README.md` — documentação pública da diretiva (uso, opções, exemplos).
- `docs/` — ainda não existe. A criar conforme necessário.

## Regras de fluxo

### Antes de começar

- Procure por implementações já existentes antes de escrever código novo.
  Duplicação é um problema maior do que reuso ligeiramente subótimo.
- Se a documentação (`README.md`, `docs/`, este arquivo) contradiz o código,
  **pergunte** qual lado está correto. Não reconcilie silenciosamente — a
  divergência costuma esconder um bug ou um requisito esquecido.
- Para mudanças não triviais, exponha o plano antes de implementar.

### Durante o trabalho

- Siga as convenções já existentes no arquivo que estiver editando. Se o
  arquivo tem um estilo, mantenha-o (a base é CoffeeScript no `Gruntfile`,
  ES2015+ via Babel em `src/`).
- **Sem falhas silenciosas, sem fallbacks improvisados.** Coisas quebradas
  devem ser ruidosas para que sejam corrigidas. Não capture-e-ignore;
  não mascare configuração faltante com defaults; não use try/catch que
  engole erros.
- **Postura de TDD: pragmática.** Escreva testes para lógica não trivial
  (cálculo de posição, throttling, integração com `$scope`). Exceções
  aceitáveis: configuração do Grunt, scripts auxiliares em `scripts/`,
  ajustes triviais no build.

### Antes de concluir uma tarefa

- Rode `npm run precommit` e garanta que passa. Se falhar por motivo não
  relacionado à mudança, sinalize — não contorne.
  - Observação: o script `precommit` é introduzido pelo PR
    `chore/bootstrap-quality-gates` (#1). Enquanto ele não estiver mergeado
    em `master`, use `npm test` (Protractor) como verificação mínima.
- Se você mudou código referenciado no `README.md` (API pública da diretiva,
  atributos suportados, eventos), atualize-o no mesmo commit.
- Se você adicionou uma regra ou processo novo, atualize este arquivo.

### Commits e PRs

- **Conventional commits** — `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`,
  `test:`. Subject ≤72 caracteres, modo imperativo, em português.
- **Sempre crie uma branch de feature** — nunca faça commit direto em
  `master`. Convenção de equipe.
- **Staging explícito por caminho.** Nunca `git add .` ou `git add -A` —
  varrem estado sujo não relacionado.
- **Um PR por mudança lógica.** Não misture refatorações não relacionadas
  com trabalho de feature.
- Todo PR deve mirar `master` do repositório `buzzmonitor/ngInfiniteScroll`,
  **nunca** outra branch de feature (stacking local tudo bem; no GitHub,
  o base é sempre o default branch).
- Antes de empurrar, faça rebase para remover commits não pertinentes ao
  escopo do PR.
- **Título e corpo do PR em português (pt-BR).** Código, caminhos e
  mensagens de commit também em português quando possível; nomes técnicos
  (`npm`, `master`, `eslint`, etc.) ficam em inglês.
- Anote dependências entre PRs explicitamente no corpo (ex.: "depende do #1
  para `npm run precommit`").

### Quando encontrar documentação desatualizada

Se você encontrar docs que não batem com a realidade, **não atualize em
silêncio**. Pergunte ao usuário qual lado está correto: o doc ou o código.

### Atualizando este arquivo

Quando adicionar uma regra, processo ou convenção que sessões futuras
precisem seguir, anexe a este arquivo. Quando criar um doc novo em `docs/`,
inclua-o no índice acima. Mantenha este arquivo como fonte única da verdade
para o comportamento do agente.

## Comandos do stack

- Build: `npx grunt` (compila `src/` → `build/` via Babel + concat + uglify).
- Testes: `npm test` (Protractor local, requer `chromedriver`).
- Lint: `npm run lint` (ESLint sobre `src` e `test`) — disponível após o PR #1.
- Lint baseline: `npm run lint:check` — disponível após o PR #1.
- Precommit: `npm run precommit` (encadeia lint + test) — disponível após o PR #1.

## Contexto do projeto

- **Maturidade: produção.** Biblioteca pública publicada no npm e usada
  por terceiros. **Preserve compatibilidade retroativa** da API da diretiva
  (atributos `infinite-scroll`, `infinite-scroll-distance`, etc.) salvo
  instrução explícita em contrário. Mudanças quebradoras exigem bump de
  major e nota no `README.md`.
- **Cadência de deploy:** publicação manual via `npm publish` após bump
  de versão em `package.json`. Não publique sem instrução explícita.
- **Build artefato versionado:** `build/ng-infinite-scroll.js` e `.min.js`
  ficam commitados. Regere com `npx grunt` quando mexer em `src/`.
- **Remotos:**
  - `origin` → `buzzmonitor/ngInfiniteScroll` (fork da empresa)
  - `fork` → `naroga/ngInfiniteScroll` (fork pessoal; alvo de `git push`)
  - `upstream` → `LaercioSantana/ngInfiniteScroll` (somente leitura)
