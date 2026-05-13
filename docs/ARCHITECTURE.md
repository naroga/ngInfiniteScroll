# Arquitetura

> **Baseline** — gerada automaticamente a partir do código em 2026-05-13.
> Revisada por: TBD. Refine antes de tratar como autoritativa.

## Visão geral

Biblioteca de uma única diretiva AngularJS distribuída como bundle UMD.
Sem servidor, sem estado: o pacote publicado é um arquivo JS único que
registra o módulo Angular `infinite-scroll` no carregamento.

- Ponto de entrada do pacote (npm): `build/ng-infinite-scroll.js`
  (`package.json:9-10`).
- Fonte canônica: `src/infinite-scroll.js`.
- `export default MODULE_NAME` expõe o nome do módulo Angular
  (`src/infinite-scroll.js:275`); consumidores normalmente o carregam via
  `<script>` e o injetam em `angular.module('app', ['infinite-scroll'])`
  (`test/spec/ng-infinite-scroll.spec.js:49`).

## Layout do repositório

```
.
├── src/                       # fonte ES2015+ (entrada do build)
│   └── infinite-scroll.js
├── test/                      # Protractor + Jasmine (e2e)
│   ├── protractor.conf.js
│   └── spec/
│       └── ng-infinite-scroll.spec.js
├── build/                     # artefatos publicados (gerados)
│   ├── ng-infinite-scroll.js
│   └── ng-infinite-scroll.min.js
├── Gruntfile.coffee           # pipeline de build/test
├── make-bower-build.sh        # publicação no repositório Bower
├── inert-bower.json           # bower.json injetado no repo Bower no release
├── .babelrc                   # presets: modern-node/6.3, es2016, stage-1
├── .eslintrc.json             # airbnb-base + babel-eslint
└── .travis.yml                # CI no Node 6 com xvfb
```

## Pipeline de build

`grunt default` executa `eslint → clean → babel → concat → uglify`
(`Gruntfile.coffee:73`).

1. ESLint sobre `src` e `test` (`Gruntfile.coffee:9-10`).
2. Babel compila `src/**/*.js` em `compile/` com presets
   `["es2015","es2016","stage-1"]` e plugins
   `add-module-exports` e `transform-es2015-modules-umd`
   (`Gruntfile.coffee:15-28`).
3. `concat` produz `build/ng-infinite-scroll.js` com banner contendo
   nome/versão/data (`Gruntfile.coffee:29-34`, `Gruntfile.coffee:7-8`).
4. `uglify` produz `build/ng-infinite-scroll.min.js`
   (`Gruntfile.coffee:35-40`).

## Pipeline de testes

`grunt test:protractor-local` encadeia:
`default → webdriver → connect:testserver → protractor:local`
(`Gruntfile.coffee:74-79`).

- Servidor estático em `0.0.0.0:8000` via `grunt-contrib-connect`
  (`Gruntfile.coffee:41-48`).
- `protractor:local` invoca `test/protractor.conf.js` passando
  `params.testThrottleValue = 500` (`Gruntfile.coffee:49-55`).
- Conf do Protractor roda Chrome com `--no-sandbox`, timeouts de 30s
  (`test/protractor.conf.js:8-13`).

## Fluxo de release

`make-bower-build.sh` só publica quando `$TRAVIS_TAG` está definido
(`make-bower-build.sh:8-10`). Em release, decriptografa
`id_rsa_nginfinite.enc`, clona
`ng-infinite-scroll/ng-infinite-scroll-bower`, copia `build/` e
`inert-bower.json` (como `bower.json`), commita e força push da tag
(`make-bower-build.sh:13-49`).

Notas:
- `peerDependencies.angular: ^1.2` (`package.json:57-59`) — biblioteca
  presume AngularJS 1.x carregado pelo consumidor.
- TBD: por que `make-bower-build.sh` força push da tag (`git push -f`)?
  Há histórico de releases retrabalhados?

## Gaps conhecidos

- TBD: a publicação npm está coberta? `package.json:12` define
  `prepublish: grunt`, mas nenhum gatilho CI parece executar
  `npm publish` (somente o Bower).
- TBD: `id_rsa_nginfinite.enc` ainda é válido após o fork para a
  organização buzzmonitor? Releases automatizados provavelmente quebram
  sem as variáveis Travis `ENCRYPTION_LABEL` correspondentes.
