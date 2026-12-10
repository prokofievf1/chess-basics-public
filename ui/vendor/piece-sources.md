# Lichess components in the Windows chess workspace

`lichess-pgn-viewer.min.js` and `lichess-pgn-viewer.css` are unmodified files from the official `@lichess-org/pgn-viewer@2.7.3` npm release. This distribution uses upstream Chessground for the board and the Lichess PGN Viewer for its PGN parser integration, move tree, comments and navigation. The packaged corresponding source archives are under `source/`.

| Component | Pinned upstream release | License |
|---|---|---|
| Lichess PGN Viewer | [2.7.3](https://github.com/lichess-org/pgn-viewer/tree/v2.7.3) | GPL-3.0-or-later |
| Chessground | [10.4.2](https://github.com/lichess-org/chessground/tree/v10.4.2) | GPL-3.0-or-later |
| chessops | [0.15.1](https://github.com/niklasf/chessops/tree/v0.15.1) | GPL-3.0-or-later |
| Snabbdom | [3.5.1](https://github.com/snabbdom/snabbdom/tree/v3.5.1) | MIT |

See the archived component sources for their license texts and the upstream `pnpm-lock.yaml` for the release's dependency versions. The chess piece designs in the distributed stylesheet are by [Colin M. L. Burnett](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard_transparent), distributed under CC BY-SA 3.0. The containing desktop workspace source files are `index.html`, `workspace.js`, `workspace.css`, `LichessDesktop.cs`, and `Build-LichessDesktop.ps1` in the packaged release.

## En Croissant presentation

The desktop workspace uses En Croissant's unmodified [gray board](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/public/board/gray.svg), [Chessground style overrides](https://github.com/franciscoBSalgueiro/en-croissant/tree/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/src/styles), [evaluation bar](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/src/components/boards/EvalBar.tsx), and [score bubble](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/src/components/panels/analysis/ScoreBubble.tsx). These parts are from En Croissant commit `b2d38a3bf466ab0ba2d7ce341276270a3d01e36f` and use its [GPL-3.0 license](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/LICENSE). The host connects the original evaluation components to the local engine result through `en-croissant/source/analysis-entry.tsx` and `analysis-state.ts`. That folder contains the component source, build script, dependency lock, and requested versions.

[En Croissant's Staunty stylesheet](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/public/pieces/staunty.css) is included unmodified. [Lichess credits](https://github.com/lichess-org/lila/blob/master/COPYING.md) attribute Staunty to **sadsnake1** under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The original external artwork retains its own license.

The move controls use the same [Tabler v3.49.0 icons](https://github.com/tabler/tabler-icons/tree/v3.49.0/icons/outline) as En Croissant's [MoveControls](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/src/components/common/MoveControls.tsx). The SVG files and their MIT license are under `en-croissant/icons/`.

The dark theme values follow En Croissant's active [Mantine provider](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/src/App.tsx), and the workspace uses the wide [analysis arrangement](https://github.com/franciscoBSalgueiro/en-croissant/blob/b2d38a3bf466ab0ba2d7ce341276270a3d01e36f/src/components/tabs/BoardsPage.tsx) with board and evaluation rail on the left, and analysis above the notation panel on the right.
