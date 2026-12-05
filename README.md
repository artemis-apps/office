# Office

Documents, spreadsheets and presentations of the other apps, opened and previewed with an ONLYOFFICE Document Server. An app of [Ismou](https://github.com/ismou-workspace/core): see [`docs/office.md`](docs/office.md), and the platform's documentation in [the SDK](https://github.com/ismou-workspace/sdk/tree/main/docs).

## Install

In Ismou › Admin › Marketplace, add this repository (`https://github.com/ismou-workspace/office`) and install Office. Or run it on a server of its own, `ghcr.io/ismou-workspace/office` (`PUBLIC_URL`, `CORE_URL`, a volume on `/data`), and enroll it from its address in Admin › Applications.

## Develop

Node 26 and pnpm 11, and [the core](https://github.com/ismou-workspace/core) running with its own `pnpm dev`.

```sh
pnpm install
pnpm dev   # http://localhost:5178, proxying its API on 4500
```

Open it: it offers to enroll it in the core. Then:

```sh
pnpm lint && pnpm typecheck && pnpm test
pnpm build && pnpm package   # dist/: its marketplace bundle and package file
```

## Release

Set the version in `ismou-app.json`, commit, then tag it (`v0.2.0`) and push the tag: its workflow attaches the bundle to a GitHub release, names it in `ismou-app.json` on `main` and publishes `ghcr.io/ismou-workspace/office`.

## License

[MIT](LICENSE)
