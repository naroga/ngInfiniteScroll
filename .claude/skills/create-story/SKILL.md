---
name: create-story
description: "Cria uma story local em `.claude/stories/<id>.md` a partir de uma descricao breve. Use quando o usuario pedir para abrir uma story, criar uma tarefa ou planejar uma feature para esta lib AngularJS. Faz exploracao do codigo, entrevista o usuario e materializa o arquivo de story que sera consumido por `/implement-feature`."
---

# create-story

Cria uma story em arquivo local de memoria (`.claude/stories/<id>.md`). Este projeto **nao usa GitHub Issues, Trello, Linear ou Jira** para tracking; a fonte unica de verdade e a pasta `.claude/stories/` (gitignored).

Argumento esperado: descricao breve da feature ou bug.

## Pre-requisitos

- O diretorio `.claude/stories/` existe e esta no `.gitignore`. Se nao estiver, pare e avise o usuario.
- O usuario deve ter informado o que quer; se o argumento estiver vazio, peca uma descricao curta antes de comecar.

## Fase 1 - Explorar o codigo

Lance ate 3 sub-agentes `Explore` em paralelo focados em:
1. A area do codigo afetada (`src/infinite-scroll.js` e qualquer arquivo correlato).
2. Specs existentes em `test/spec/` que cubram comportamento parecido.
3. Configuracao de build/lint que possa precisar mudar (`Gruntfile.coffee`, `.eslintrc.json`, `.babelrc`).

Use os resultados para entender o que existe antes de entrevistar.

## Fase 2 - Entrevistar o usuario

Use `AskUserQuestion` com perguntas dinamicas e contextualizadas. Categorias possiveis (escolha as relevantes; **nao** mande um checklist fixo):

- User story: quem precisa, o que precisa, por que.
- Escopo: o que esta dentro, o que esta fora.
- Edge cases: comportamento em cenarios limite (lista vazia, scroll com container customizado, disabled flag, destroy durante callback).
- Compatibilidade: a feature precisa funcionar em AngularJS 1.2? 1.5+? Ambos?
- API publica: novos atributos da diretiva? Mudancas em atributos existentes?
- Testes: como vai ser testado dado que Protractor depende de browser?
- Criterios de aceitacao explicitos.
- Importancia/urgencia.

Confirme as respostas com o usuario antes de seguir.

## Fase 3 - Escolher um id

Use o proximo numero sequencial olhando `.claude/stories/*.md`. Se nao existir nenhum, comece em `001`. Formato: `001`, `002`, ..., `099`, `100`.

## Fase 4 - Materializar o arquivo

Escreva `.claude/stories/<id>.md` com este shape (frontmatter YAML + corpo Markdown):

```markdown
---
id: <id>
title: <titulo curto, imperativo, sem ponto final>
type: feature | bugfix | chore | refactor | docs
status: todo
created: <YYYY-MM-DD>
---

## User story
<como X eu quero Y para Z>

## Contexto
<resumo do que existe hoje e por que a mudanca e necessaria>

## Escopo
- Dentro: ...
- Fora: ...

## Criterios de aceitacao
- [ ] ...
- [ ] ...

## Arquivos provavelmente afetados
- `src/...`
- `test/spec/...`

## Notas tecnicas
<edge cases, compatibilidade, testes>
```

## Fase 5 - Confirmar e reportar

Mostre o caminho do arquivo criado ao usuario e o titulo escolhido. Nao tente abrir PRs nem branches nesta skill; isso e papel de `/implement-feature`.

## Regras

- Nunca crie a story sem confirmar titulo e criterios de aceitacao com o usuario.
- Nunca adicione assinatura de IA no corpo.
- Nao referencie tools MCP que este projeto nao configurou.
- Nao chame `gh issue create` nem qualquer outro tracker remoto; este projeto usa memoria local.
