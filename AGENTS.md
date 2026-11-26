# AGENTS.md

Instructions for AI coding agents working in this repository.

## What this is

A small Matrix widget that lets people play Cosmic Horizon inside a Matrix room (for example in Element). The widget asks the Matrix client for an OpenID token, posts it to the game server at `POST /api/auth/matrix`, and then loads the game client in an iframe with the returned game token. It is plain TypeScript built with Vite, using `matrix-widget-api`. The repo has no README and no CI; `npm test` runs a small unit test file. A systemd unit in the repo shows it was served as a static build on port 4200; whether it still runs is not shown by the repo.

## Layout

- `index.html` page shell: loading state, error state with retry, the game iframe.
- `src/main.ts` boot flow: widget check, Matrix auth, game load, retry.
- `src/widget-api.ts` Matrix Widget API setup, URL params, OpenID token request.
- `src/auth.ts` calls the game server and builds the game URL.
- `src/style.css`, `src/vite-env.d.ts` styles and env typings.
- `.env.example` build-time settings `VITE_GAME_SERVER` and `VITE_GAME_CLIENT`.
- `coho-matrix-widget.service` systemd unit that serves `dist/` with `serve`.

## Commands

From `package.json` (dependencies are not installed in this clone; none of these were run when this file was written):

```sh
npm ci            # package-lock.json is committed
npm run dev       # Vite dev server on port 4200
npm run build     # tsc type check, then vite build into dist/
npm run preview
```

`npm run build` type checks (`tsc` in strict mode with `noEmit`) and builds. `npm test` runs the unit tests in `tests/`. There is no linter.

Outside a Matrix client the page only shows a message. Testing the full flow needs a Matrix client that hosts the widget and a game server that accepts `/api/auth/matrix`.

## Deployment

The build is static (`dist/`), served by the systemd unit in the repo. `VITE_*` values are baked in at build time. An agent does not deploy, run `systemctl`, or change a running host. A change to a running system is a reviewed script the owner runs.

## Rules for agents

- Ask before large changes. Explain the problem and the proposed fix first. Keep diffs small and surgical.
- Never commit secrets: keys, tokens, passwords, `.env` files. Secrets live in a password manager and are read at run time.
- Never delete this repository or rewrite published history.
- Do not change `coho-matrix-widget.service`, `vite.config.ts` or other deployment files unless that is the task.
- The auth contract is shared with the game (in the separate Cosmic Horizon repos). Changing the request body of `/api/auth/matrix` or the `#matrixToken=` fragment breaks the game unless the clients change too. Coordinate both sides. The token goes after `#`, never in the query string: a query string is written to the web server's access log, and the game clients refuse `?matrixToken=` links.
- `matrixUserId` is optional on purpose: the server derives the user from the OpenID token. Do not make the server trust a client-sent user id.
- Do not call `sendContentLoaded()`; Element loads the widget with `waitForIframeLoad=true`.
- `src/main.ts` and `src/widget-api.ts` log every incoming postMessage and all URL params to the console for debugging. Do not add logging of token values.
- Run `npm run build` and `npm test` before saying a change is done. Say plainly what was not run.
- Commit messages: short, imperative, say what changed.

## Never commit or publish

This repository is public.

- Secrets of any kind, `.env` files, or real Matrix or game tokens (including tokens pasted from browser logs).
- Personal details about the owner: real name beyond what the repo shows, location, employer, health or family.
- Internal hostnames, IP addresses, tailnet names, machine usernames or paths under `/home`. Describe infrastructure generically ("the game server", "the static host").
