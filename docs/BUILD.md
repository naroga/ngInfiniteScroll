# Build e Release

> **Baseline** — gerada automaticamente a partir do código em 2026-05-13.
> Revisada por: TBD. Refine antes de tratar como autoritativa.

## Toolchain

- Grunt 0.4.x como orquestrador (`package.json:43`).
- Babel 6 com presets `modern-node/6.3 + es2016 + stage-1`
  (`.babelrc:2`).
- ESLint 3 com `airbnb-base` + `babel-eslint`
  (`.eslintrc.json:2-4`, `package.json:40-42`).
- `coffee-script ~1.8.0` para interpretar `Gruntfile.coffee`
  (`package.json:39`).

## Comandos

| Comando | Efeito |
|---|---|
| `grunt` ou `grunt default` | `eslint → clean → babel → concat → uglify` (`Gruntfile.coffee:73`). |
| `npm test` → `grunt test:protractor-local` | Build + webdriver-manager update + servidor estático + Protractor (`package.json:13`, `Gruntfile.coffee:74-79`). |
| `npm run prepublish` → `grunt` | Hook de publicação npm (`package.json:12`). |
| `grunt eslint` | Lint isolado de `src` e `test` (`Gruntfile.coffee:9-10`). |
| `grunt webdriver` | Executa `webdriver-manager update` via Node (`Gruntfile.coffee:57-64`). |
| `grunt sauce-connect` | Inicia Sauce Connect com `sauceUser`/`sauceKey` globais (`Gruntfile.coffee:66-71`). |

## Estágios do build (default)

1. **ESLint** — `eslint.target = ['src', 'test']` (`Gruntfile.coffee:9-10`).
2. **Clean** — apaga `compile/**` e `build/**` com `force: true`
   (`Gruntfile.coffee:11-14`).
3. **Babel** — transpila `src/**/*.js` em `compile/` com plugins
   `add-module-exports` e `transform-es2015-modules-umd`
   (`Gruntfile.coffee:15-28`).
4. **Concat** — agrega `compile/**/*.js` em
   `build/ng-infinite-scroll.js` com banner
   `/* <pkg.name> - v<pkg.version> - <today> */`
   (`Gruntfile.coffee:7-8`, `Gruntfile.coffee:29-34`).
5. **Uglify** — produz `build/ng-infinite-scroll.min.js`
   (`Gruntfile.coffee:35-40`).

## Artefatos publicáveis

- `build/ng-infinite-scroll.js` — bundle UMD não minificado
  (`package.json:9-10` aponta para ele como `main` e `browser`).
- `build/ng-infinite-scroll.min.js` — minificado.

`peerDependencies.angular: ^1.2` (`package.json:57-59`).

## CI e release

- Travis CI roda Node 6 com xvfb (`.travis.yml:3-7`).
- `after_success: ./make-bower-build.sh` (`.travis.yml:14`).
- `make-bower-build.sh:8-10` **só executa o release quando
  `$TRAVIS_TAG` está definido**; do contrário sai com `exit 0`.
- Release decriptografa `id_rsa_nginfinite.enc` via variáveis Travis
  `encrypted_${ENCRYPTION_LABEL}_key` e `..._iv`
  (`.travis.yml:11-13`, `make-bower-build.sh:13-19`).
- Clona `git@github.com:ng-infinite-scroll/ng-infinite-scroll-bower.git`,
  copia `build/` e `inert-bower.json` → `bower.json`, commita, força
  push de branch e tag (`make-bower-build.sh:24-49`).

## Gaps conhecidos

- TBD: validar se a configuração Travis ainda é o CI ativo no fork
  buzzmonitor (PRs em aberto adicionam quality-gates separados —
  ver PR #1).
- TBD: `package.json:7` ainda aponta para
  `git://github.com/sroze/ngInfiniteScroll.git` — não foi atualizado no
  fork.
- TBD: nenhum comando "release npm" está documentado; presumivelmente
  manual (`npm publish` após `grunt`).
- TBD: a chave `id_rsa_nginfinite.enc` foi gerada para o repo upstream
  original; releases automáticos via Travis provavelmente quebram no
  fork sem regerar.
