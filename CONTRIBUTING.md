# Contributing

Atlas Gourmand follows GitHub Flow: `main` is always deployable, work happens
on short-lived branches, and every change lands through a pull request that is
squash-merged. The rules of the code itself (brand, tokens, components,
content, languages) are in [CLAUDE.md](CLAUDE.md) and [readme.md](readme.md).

## Report a bug or ask for a feature

1. Search the [open issues](https://github.com/AdCodicem/atlas-gourmand/issues) first.
2. Open an issue with the **Bug report** or **Feature request** form:
   <https://github.com/AdCodicem/atlas-gourmand/issues/new/choose>.

A security problem never goes in an issue: follow [SECURITY](SECURITY.md).

## Set up

Prerequisites: Node.js (the version in `.nvmrc`), pnpm (the version in
`package.json`'s `packageManager`), the .NET SDK (the version in
`global.json`), and [pre-commit](https://pre-commit.com) or
[prek](https://github.com/j178/prek).

```bash
git clone https://github.com/AdCodicem/atlas-gourmand.git
cd atlas-gourmand
pnpm install
dotnet restore
pre-commit install   # or: prek install
pnpm --filter atlas-gourmand-storybook exec playwright install chromium   # once, for the story tests
```

## Build and test

What CI runs on every pull request:

```bash
pnpm format:check        # Prettier
pnpm lint                # ESLint, no warning allowed
pnpm typecheck           # strict TypeScript, every workspace package
pnpm test                # Vitest: packages/ui, the content tests, apps/site
pnpm build               # the site, prerendered
dotnet format whitespace --folder --verify-no-changes
dotnet build --configuration Release
dotnet test --configuration Release
```

Run before pushing a change to a component or a screen (too long for CI):

```bash
pnpm test:stories        # every story in Chromium, twice with axe, then rendered on a server and hydrated
```

## Pull request titles: Conventional Commits

Pull requests are squash-merged, and the title becomes the commit on `main`.
The changelog and the version numbers will be computed from those commits, so
the title must follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>[optional scope]: <description>
```

| Type                                                        | Use for                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| `feat`                                                      | something a visitor can do or see that they could not before |
| `fix`                                                       | a bug fix                                                    |
| `perf`                                                      | a performance improvement                                    |
| `docs`, `refactor`, `test`, `build`, `ci`, `chore`, `style` | everything else                                              |

A breaking change adds `!` after the type (`feat!: drop the old addresses`)
or a `BREAKING CHANGE:` footer. Scopes name the part of the monorepo:
`site`, `ui`, `tokens`, `storybook`, `api`. CI checks every pull request title.

## Pull requests

1. Branch from `main` (`feat/…`, `fix/…`, `chore/…`; the authoring skills name
   theirs, see [CLAUDE.md](CLAUDE.md)).
2. Keep each pull request to one logical change.
3. Add or update tests for every behavior change.
4. Run the format and lint commands before pushing; CI runs them too.
5. Fill in the pull request template.

## Code style

`.editorconfig`, Prettier, ESLint and the .NET analyzers define the style; the
format commands apply most of it.
