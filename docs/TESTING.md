# Testes

> **Baseline** — gerada automaticamente a partir do código em 2026-05-13.
> Revisada por: TBD. Refine antes de tratar como autoritativa.

## Stack

- **Protractor 1.4.0** como driver e2e (`package.json:54`).
- **Jasmine** (`describe`/`it`/`expect`) é o framework de asserções
  embutido no Protractor (uso em
  `test/spec/ng-infinite-scroll.spec.js:131-281`).
- **Chrome** como único browser, executado com `--no-sandbox`
  (`test/protractor.conf.js:8-13`).
- `babel-register` é carregado em runtime pela conf
  (`test/protractor.conf.js:1`) para suportar a sintaxe ES2015+ dos
  specs.

## Layout

```
test/
├── protractor.conf.js              # config Protractor
└── spec/
    └── ng-infinite-scroll.spec.js  # único spec
```

`specs: ['**/*.spec.js']` (`test/protractor.conf.js:4`).

## Matriz de versões

O spec roda **toda a suíte** contra quatro versões AngularJS:
`1.2.29`, `1.3.20`, `1.4.12`, `1.5.8`
(`test/spec/ng-infinite-scroll.spec.js:280`).

Para cada versão, três containers são exercitados:
`window`, `ancestor`, `parent`
(`test/spec/ng-infinite-scroll.spec.js:273`).

Para cada container, dois modos:
- **sem throttling** (`THROTTLE_MILLISECONDS = null`)
  (`test/spec/ng-infinite-scroll.spec.js:139-197`).
- **com throttling** (valor vem de `browser.params.testThrottleValue =
  500`) (`test/spec/ng-infinite-scroll.spec.js:199-267`,
  `Gruntfile.coffee:53-55`).

Total: 4 × 3 × 2 = 24 combinações, cada uma cobrindo ~5 cenários.

## Cenários cobertos

Por configuração, o spec verifica
(`test/spec/ng-infinite-scroll.spec.js`):

- Gatilho imediato + ao rolar até o fim (linhas 142-149, 202-211).
- `infinite-scroll-immediate-check='false'` (linhas 151-160, 213-220).
- `infinite-scroll-disabled` respeita estado busy (linhas 162-169,
  222-230).
- `infinite-scroll-distance='1'` calibra a zona de gatilho (linhas
  171-180, 242-251).
- `infinite-scroll-listen-for-event` dispara via `$emit` (linhas
  182-195, 253-265).
- Cenários throttled adicionais: re-enable após `disabled` voltar a
  false (linhas 232-240).

## Páginas de teste

O spec gera dinamicamente `.tmp/index.html`
(`test/spec/ng-infinite-scroll.spec.js:122-137`) com:
- AngularJS carregado de
  `ajax.googleapis.com/ajax/libs/angularjs/${version}/angular.min.js`
  (linha 46).
- `build/ng-infinite-scroll.js` servido localmente (linha 47).
- Módulo `app` configurando `THROTTLE_MILLISECONDS` e expondo
  `loadMore`, `enable`, `triggerEvent` (linhas 49-68).

Páginas são servidas por `grunt-contrib-connect` em
`http://localhost:8000/` (`Gruntfile.coffee:41-48`,
`test/protractor.conf.js:5`).

## Helper de retry

`retry(times, fn)` (`test/spec/ng-infinite-scroll.spec.js:4-18`) repete
`fn` até `times` vezes, chamando `browser.restart()` entre falhas.
Aplicado a dois cenários flaky com 16 tentativas
(`test/spec/ng-infinite-scroll.spec.js:222`, `:254`).

## Como rodar

```bash
npm test                  # alias para grunt test:protractor-local
grunt test:protractor-local
```

A task encadeia: `default → webdriver → connect:testserver →
protractor:local` (`Gruntfile.coffee:74-79`).

`grunt webdriver` baixa o WebDriver localmente
(`Gruntfile.coffee:57-64`).

## Lint

Lint é parte do build, não dos testes:
`grunt eslint` (target `['src','test']`, `Gruntfile.coffee:9-10`).
O diretório `test/` tem `.eslintrc.json` próprio (override local —
verificar conteúdo se for relevante para autores de teste).

## Gaps conhecidos

- TBD: o helper `retry()` mascara flakes — quais testes são flaky e
  por quê? Os dois usos atuais
  (`test/spec/ng-infinite-scroll.spec.js:222`, `:254`) sugerem timing
  de Sauce/Travis, não regressões.
- TBD: nenhum teste unitário (puro Jasmine sem browser) — funções como
  `throttle()` e `defaultHandler()` (`src/infinite-scroll.js:63-132`)
  só são exercitadas via e2e.
- TBD: `browser.params.testThrottleValue` é fixado em 500ms em
  `Gruntfile.coffee:55`; testes não exploram outros valores.
- TBD: Protractor 1.4.0 está descontinuado há anos; ver PR #1
  (quality-gates) para o caminho de modernização.
