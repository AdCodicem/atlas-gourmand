/**
 * semantic-release, run by `.github/workflows/release.yml` when the maintainer dispatches it from
 * `main` (ADR 0011). It reads the squash commits since the last `v*` tag — the pull requests'
 * titles, Conventional Commits (`pr-title.yml`) — and, when one of them releases something,
 * writes the notes into CHANGELOG.md, commits that file to `main`, tags the commit and writes
 * the GitHub Release. The workflow then deploys the tag.
 *
 * `feat` releases a minor, `fix` and `perf` a patch, `!` or a `BREAKING CHANGE` footer a major;
 * the other types release nothing. The site stays in `0.x` until M03 opens it to search engines:
 * no commit carries a breaking change before that one (CONTRIBUTING.md).
 *
 * @type {import("semantic-release").GlobalConfig}
 */
export default {
  branches: ["main"],
  tagFormat: "v${version}",
  plugins: [
    [
      "@semantic-release/commit-analyzer",
      {
        preset: "conventionalcommits",
        // What production doesn't contain releases nothing, whatever its type: Storybook isn't
        // deployed, and the API isn't until M06. A rule that matches wins over the default rules.
        releaseRules: [
          { scope: "storybook", release: false },
          { scope: "api", release: false },
        ],
      },
    ],
    [
      "@semantic-release/release-notes-generator",
      {
        preset: "conventionalcommits",
        parserOpts: {
          // An issue is `#12`, never the `#8203` of `&#8203;`, the zero-width space Renovate
          // writes into its pull requests' descriptions (`@&#8203;tabler/icons-react`).
          issuePrefixes: [/(?<!&)#/],
        },
      },
    ],
    // The notes, newest first, under one title. The file is generated, never edited by hand:
    // Prettier skips it, and the pre-commit hooks pass on it as written.
    [
      "@semantic-release/changelog",
      { changelogFile: "CHANGELOG.md", changelogTitle: "# Changelog" },
    ],
    // Pushed to `main` with the workflow's token, then tagged: the tag holds its own notes. If
    // `main` moved since the dispatch, nothing is released and release.yml fails: dispatch it again.
    [
      "@semantic-release/git",
      { assets: ["CHANGELOG.md"], message: "chore(release): ${nextRelease.gitTag} [skip ci]" },
    ],
    // The GitHub Release, and nothing else on GitHub: no comment on a pull request or an issue,
    // no label, no issue opened on a failure — so the job needs `contents: write` alone.
    [
      "@semantic-release/github",
      { successCommentCondition: false, failCommentCondition: false, releasedLabels: false },
    ],
  ],
};
