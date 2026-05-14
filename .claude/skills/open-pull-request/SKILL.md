---
name: open-pull-request
description: "Abre um PR no fork `naroga/ngInfiniteScroll` mirando `buzzmonitor/ngInfiniteScroll:master`. Infere story pai, titulo curto e corpo estruturado em pt-BR. Use quando os commits ja estao prontos e for hora de publicar a mudanca."
---

# open-pull-request

Abre um PR com titulo e corpo em pt-BR. Este projeto tem dois remotes relevantes:
- `origin` -> `buzzmonitor/ngInfiniteScroll` (READ-only para o usuario `naroga`).
- `fork` -> `naroga/ngInfiniteScroll` (write).
- `upstream` -> repo externo (NUNCA tocar).

O push vai para `fork`; o PR mira `buzzmonitor/ngInfiniteScroll:master`.

## Fase 1 - Coletar contexto

- `git status` (sem `-uall`).
- `git log master..HEAD --oneline`.
- `git diff master...HEAD --stat`.
- `git diff master...HEAD` (so as primeiras ~200 linhas para inferir tipo de mudanca).

Se a branch ja foi pushada, capture o nome remoto correspondente em `fork`.

## Fase 2 - Inferir story pai

Branch tipica: `<id>-<kebab>`. Se houver `.claude/stories/<id>.md`, leia titulo e criterios de aceitacao para enriquecer o corpo.

Se o nome da branch nao casar com nenhum id, siga sem story pai e marque essa lacuna no corpo.

## Fase 3 - Inferir tipo e tamanho

Tipo (a partir dos commits + diff): `feat`, `fix`, `refactor`, `docs`, `chore`, `test`.
Tamanho aproximado: small (<100 linhas), medium (100-400), large (>400). Use para descrever, nao para label (este projeto nao tem labels customizadas no GitHub).

## Fase 4 - Escrever o titulo

- Curto (~60 chars), imperativo, sem ponto final, sem id da story no inicio.
- Em pt-BR.
- Ex.: `feat: suportar container customizado em infinite-scroll`.

## Fase 5 - Escrever o corpo

Template:

```markdown
## Resumo
<1-3 bullets do que muda e por que>

## Story relacionada
- `.claude/stories/<id>.md` (story local; nao versionada)
<ou: "Nao ha story pai; mudanca pontual.">

## Mudancas
- ...

## Como validar
- [ ] `npx grunt eslint` passa.
- [ ] `npx grunt` (default) gera `build/ng-infinite-scroll.js` e `.min.js`.
- [ ] `npm test` (Protractor) roda manualmente em ambiente com browser.

## Dependencias
<liste PRs dos quais este depende, se houver. Ex.: "Depende do PR #2 (CLAUDE.md).">

## Observacoes
<qualquer coisa que precise atencao do reviewer>
```

Confirme titulo e corpo com o usuario antes de criar o PR.

## Fase 6 - Push

Se a branch ainda nao foi enviada para `fork`:
```
git push -u fork <branch>
```
Nunca faca push para `origin` ou `upstream`.

## Fase 7 - Criar o PR

Use `gh pr create` com `--repo buzzmonitor/ngInfiniteScroll`, `--base master`, `--head naroga:<branch>`, `--title ...`, `--body-file <tmpfile>`.

Nao adicione reviewers a menos que o usuario peca.

## Fase 8 - Reportar a URL

Mostre a URL do PR ao usuario.

## Regras

- Sem assinatura de IA ("Co-Authored-By", "Generated with Claude Code", etc.) a menos que o usuario peca.
- PR sempre mira `buzzmonitor/ngInfiniteScroll:master` (default branch).
- PR contem somente os commits da feature; nao stack sobre outra branch de feature -- se a branch foi criada a partir de outra branch que nao master, pare e avise.
- Em pt-BR.
- Nao auto-merge.
