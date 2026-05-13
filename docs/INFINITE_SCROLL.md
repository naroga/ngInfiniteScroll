# Diretiva `infiniteScroll`

> **Baseline** — gerada automaticamente a partir do código em 2026-05-13.
> Revisada por: TBD. Refine antes de tratar como autoritativa.

## Propósito

Diretiva AngularJS que dispara uma expressão sempre que um container
(janela, elemento pai ou seletor arbitrário) é rolado até próximo do fim
do elemento decorado, viabilizando carregamento progressivo de listas
(`src/infinite-scroll.js:5-273`).

## Superfície pública

### Módulo

- `infinite-scroll` — nome de módulo Angular registrado e exportado como
  default do bundle ESM (`src/infinite-scroll.js:3`,
  `src/infinite-scroll.js:5`, `src/infinite-scroll.js:275`).

### Valores configuráveis

- `THROTTLE_MILLISECONDS` — Angular `value`, default `null`. Quando não
  nulo, envolve o handler de scroll com `throttle()`
  (`src/infinite-scroll.js:6`, `src/infinite-scroll.js:134-136`).

### Diretiva `infiniteScroll`

Diretiva de atributo com escopo isolado
(`src/infinite-scroll.js:7-19`):

| Atributo | Binding | Função |
|---|---|---|
| `infinite-scroll` | `&` (expressão) | Callback executado quando o elemento entra na zona de gatilho (`src/infinite-scroll.js:12`, `src/infinite-scroll.js:88-94`). |
| `infinite-scroll-container` | `=` (two-way) | Container alvo: HTMLElement, jqLite/jQuery wrapper, ou seletor CSS string (`src/infinite-scroll.js:13`, `src/infinite-scroll.js:213-242`). |
| `infinite-scroll-distance` | `=` | Múltiplo da altura do container que define a zona de gatilho. Default `0` (`src/infinite-scroll.js:14`, `src/infinite-scroll.js:156-162`). |
| `infinite-scroll-disabled` | `=` | Quando truthy, suprime invocações; ao voltar a false, dispara se houve gatilho pendente (`src/infinite-scroll.js:15`, `src/infinite-scroll.js:170-180`). |
| `infinite-scroll-use-document-bottom` | `=` | Usa o fim do `documentElement` em vez do fim do elemento decorado (`src/infinite-scroll.js:16`, `src/infinite-scroll.js:78-80`, `src/infinite-scroll.js:185-190`). |
| `infinite-scroll-listen-for-event` | `@` (string) | Nome de evento `$rootScope` que dispara o handler manualmente (`src/infinite-scroll.js:17`, `src/infinite-scroll.js:209-211`). |

### Atributos não-bindados (lidos via `attrs`)

- `infinite-scroll-parent` — se presente, fixa o container como
  `elem.parent()` (`src/infinite-scroll.js:246-248`).
- `infinite-scroll-self` — se presente, fixa o container como o próprio
  elemento (`src/infinite-scroll.js:250-252`).
- `infinite-scroll-immediate-check` — se presente, controla se o handler
  roda no primeiro tick `$interval` após o link (`src/infinite-scroll.js:257-269`).

## Dependências

Injeções angulares (`src/infinite-scroll.js:8-9`):

- `$rootScope` — usado para registrar listener de evento opcional e para
  verificar `$$phase` antes de invocar o callback
  (`src/infinite-scroll.js:89`, `src/infinite-scroll.js:210`).
- `$window` — envolto em `angular.element` para servir como container
  default (`src/infinite-scroll.js:21`, `src/infinite-scroll.js:207`).
- `$interval` — usado tanto para o agendamento inicial do check
  (`src/infinite-scroll.js:268`) quanto para o throttle
  (`src/infinite-scroll.js:113`, `src/infinite-scroll.js:127`).
- `THROTTLE_MILLISECONDS` (value local).
- `angular` — importado do pacote `angular` (`src/infinite-scroll.js:1`).

## Internals relevantes

- `defaultHandler()` calcula `elementBottom - containerBottom` e dispara
  quando `remaining <= height(container) * scrollDistance + 1`
  (`src/infinite-scroll.js:63-99`). O `+1` é tolerância para arredondamento.
- Em janela vs. container customizado, a fórmula de
  `containerBottom`/`elementBottom` diverge
  (`src/infinite-scroll.js:66-76`).
- `throttle()` é uma versão enxuta do underscore: primeira invocação é
  imediata, última sempre é executada após `wait`
  (`src/infinite-scroll.js:107-132`).
- `changeContainer()` desliga listener do container anterior antes de
  ligar no novo, prevenindo handlers duplicados
  (`src/infinite-scroll.js:196-205`).
- `handleInfiniteScrollContainer()` aceita: HTMLElement
  (`nodeType === 1`), array-like com `.append` (jqLite/jQuery), string
  (seletor via `document.querySelector`), ou wrapper já criado
  (`src/infinite-scroll.js:225-233`). Lança `Error('invalid
  infinite-scroll-container attribute.')` se nenhum caminho casar
  (`src/infinite-scroll.js:235-237`).

## Invariantes visíveis

- Cleanup em `$destroy`: desliga listener, cancela event listener
  opcional, cancela `checkInterval` (`src/infinite-scroll.js:138-149`).
- Quando `infinite-scroll-disabled` volta a `false`, o handler é
  re-disparado se havia gatilho pendente (`checkWhenEnabled`)
  (`src/infinite-scroll.js:172-175`).
- O handler executa o callback via `$apply` apenas se não houver
  `$$phase` ativo, evitando "digest already in progress"
  (`src/infinite-scroll.js:89-93`).
- `scrollDistance = parseFloat(v) || 0` — valores não-numéricos viram 0
  (`src/infinite-scroll.js:157`).
- Há sempre **exatamente um** listener `scroll` no container ativo,
  trocado em `changeContainer()` (`src/infinite-scroll.js:196-205`).

## Gaps conhecidos

- TBD: o comentário em `src/infinite-scroll.js:161` diz "If I don't
  explicitly call the handler here, tests fail. Don't know why yet."
  Mesma incógnita em `src/infinite-scroll.js:179`. Confirmar se ainda é
  necessário com versões atuais de Angular.
- TBD: `handleInfiniteScrollContainer` ignora silenciosamente
  `newContainer.length === 0` (`src/infinite-scroll.js:219-221`). Isso
  é intencional para suportar bindings que ainda não resolveram, mas não
  há cobertura explícita disso.
- TBD: `intervalCheck()` retorna `$interval.cancel(checkInterval)`
  (`src/infinite-scroll.js:265`), mas o tick não tem `count`, logo
  roda repetidamente até o cancel — o comportamento esperado é "checar
  uma vez após o link e parar". Verificar se isso de fato é o que
  acontece em todos os browsers alvo.
- TBD: `useDocumentBottom` (`src/infinite-scroll.js:78-80`) só é
  verificado dentro do `defaultHandler`; o efeito de mudar a flag em
  runtime depende do próximo scroll. Comportamento documentado?

## Testes

Cobertura e2e em `test/spec/ng-infinite-scroll.spec.js`. Detalhes em
`docs/TESTING.md`.
