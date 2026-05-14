---
name: implement-feature
description: "Orquestra a implementacao de uma story local (`.claude/stories/<id>.md`): cria branch, quebra em sub-tarefas (uma por arquivo do escopo), spawna agentes em ondas paralelas, observa CI legado e abre PR via `/open-pull-request`. Use sempre que o usuario apontar uma story e pedir para implementa-la."
---

# implement-feature

Orquestrador que consome uma story em `.claude/stories/<id>.md` e leva ate um PR verde. **O orquestrador nao edita codigo de aplicacao** -- somente coordena agentes, escreve arquivos de sub-tarefa e roda comandos git.

Argumento esperado: o id da story (ex.: `003`) ou o caminho do arquivo.

## Fase 1 - Ler a story e preparar a branch

1. Leia `.claude/stories/<id>.md`. Se nao existir, pare e avise.
2. Verifique que o working tree esta limpo (`git status`). Se nao estiver, pare e avise; nao stash.
3. Atualize master: `git checkout master && git pull --ff-only origin master`.
4. Crie a branch: `<id>-<kebab-do-titulo>` (ex.: `003-suporte-container-customizado`). Trunque o kebab em ~50 chars.

## Fase 2 - Planejar as ondas

Quebre o trabalho em sub-tarefas seguindo:
- **Isolamento por arquivo**: duas sub-tarefas da mesma onda nao podem editar o mesmo arquivo.
- **Ondas sequenciais**: Onda 1 = fundacoes (refactor de base, ajuste de build, mudancas que outros dependem); Onda 2+ = features dependentes; ultima onda = docs/README/changelog.
- **Maximo 6 sub-tarefas por story** (limite arbitrario para manter coordenacao sa).
- **Tests vivem na mesma sub-tarefa do codigo que testam** (specs do Protractor junto da mudanca na diretiva).

Materialize cada sub-tarefa em `.claude/stories/<id>/sub-<n>.md`:

```markdown
---
parent: <id>
sub: <n>
wave: <numero da onda>
agent: library-implementer
status: todo
files:
  - src/infinite-scroll.js
  - test/spec/<spec>.js
---

## Objetivo
<o que esta sub-tarefa entrega>

## Arquivos
- ... (mesma lista do frontmatter)

## Criterios de aceitacao
- [ ] ...

## Dependencias
- (vazio se onda 1) ou (`sub-1`, `sub-2`, ...)
```

Confirme o plano com o usuario antes de spawnar agentes.

## Fase 3 - Executar ondas

Para cada onda em ordem:
1. Spawne **um agente fresco** por sub-tarefa, em paralelo. Use `library-implementer` (o unico agente desta toolkit).
2. Passe ao agente o caminho da sub-tarefa e o caminho da story pai.
3. Aguarde todas as sub-tarefas da onda concluirem (`status: done` no frontmatter).
4. Se alguma falhar, **nao prossiga para a proxima onda** -- spawne um agente de fix dedicado para aquela sub-tarefa antes de avancar.
5. Apos cada onda, rode `npx grunt eslint` localmente para checagem rapida.

## Fase 4 - Validar localmente

Antes de abrir o PR:
- `npx grunt` (default) deve gerar `build/ng-infinite-scroll.js` e `.min.js` sem erro.
- `npm test` roda Protractor. **Protractor depende de browser**; se o ambiente nao tiver, marque essa verificacao como pendente no PR e sinalize ao usuario para rodar manualmente.
- Verifique `git status` e `git diff --stat` para garantir que so os arquivos planejados foram tocados.

## Fase 5 - Abrir o PR

Invoque `/open-pull-request`. Essa skill cuida do push, do titulo, do corpo e dos labels.

## Fase 6 - Loop de CI (Travis legado)

Este projeto usa `.travis.yml` legado. Se o CI estiver ativo:
- Acompanhe o status do build no PR.
- Se falhar, leia os logs, spawne `library-implementer` para corrigir, comite, faca push, re-cheque.
- Repita ate ficar verde **ou** documente no PR que o Travis legado nao esta operacional e a verificacao foi manual.

Se o CI nao estiver ativo (instalacao do Travis removida), avise no corpo do PR.

## Fase 7 - Loop de review

Ao receber comentarios no PR:
- Leia `gh pr view <num> --comments` (somente leitura no upstream; OK).
- Para feedback acionavel, spawne `library-implementer` com uma sub-tarefa de fix.
- Comite, faca push, re-cheque.

## Regras

- O orquestrador **nunca** edita codigo da lib diretamente. So git, gh, e arquivos em `.claude/stories/`.
- Nunca rode `git add .` nem `-A` em nome dos agentes.
- Commits seguem `#<id> <type>(infinite-scroll): <descricao>`.
- Sem assinatura de IA em commits ou no corpo do PR.
- PRs sempre miram a default branch (`master`) e contem apenas seus proprios commits; nao stack sobre outras branches.
- Se a story pedir algo que viola CLAUDE.md (se existir), pare e pergunte.
