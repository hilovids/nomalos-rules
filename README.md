# Nomalos

Nomalos is an abstract strategy game involving the placement of pieces on a board.
Players maximise their territory through the construction of same-coloured islands
containing odd numbers of connected pieces. It was designed to draw the greatest possible
strategic depth from the fewest and simplest rules. Nomalos was created by Davis Murphy in
July 2020.

Play online at [hilovids.com/nomalos](https://hilovids.com/nomalos). This repository is the reference
text of the rules.

## The rules

1. Players take turns.
2. On your turn, place one of your pieces on any empty space.
3. If the piece you placed is now part of an even **island** (a group of same-coloured
   pieces connected through edges, not diagonals), that island is removed, and so are the
   spaces it was on.
4. The game ends when every space is occupied or removed.
5. When there are no more spaces to play on, the player with the most pieces on the board
   wins. Removed spaces count for no one.

A standard game has two players, White first, on an empty 11 × 11 grid.

The full, numbered rules are in [RULES.md](RULES.md).

## Downloads

Every format is built from the same source, [RULES.md](RULES.md), and lives in
[dist/](dist/). The same files are published at
[hilovids.com/nomalos/rules](https://hilovids.com/nomalos/rules).

| Document | Formats |
| --- | --- |
| **Comprehensive Rules**, every rule numbered for reference | [HTML](dist/nomalos-rules.html) · [PDF](dist/nomalos-rules.pdf) · [Markdown](dist/nomalos-rules.md) · [plain text](dist/nomalos-rules.txt) |
| **Quick Reference**, one page with illustrated examples | [PDF](dist/nomalos-quick-reference.pdf) · [HTML](dist/nomalos-quick-reference.html) |

If the Quick Reference and the Comprehensive Rules ever disagree, the Comprehensive Rules
apply.

## Divergent Nomalos

An alternate rule set, and the form in which the game was first played: removed islands
leave their spaces empty and playable instead of taking them off the board. It is
described in a footnote to the rules.

## Citing the rules

Cite a rule by its number and the edition:

> Nomalos Comprehensive Rules v1.0, 402.3

and the rules as a whole as:

> Murphy, D. (2020). *Nomalos*. Comprehensive Rules, version 1.0 (2026).

Each edition is a tagged release (`v1.0`, `v1.1`, …). Rule numbers are not reused, so a
citation to an earlier edition stays meaningful. [CITATION.cff](CITATION.cff) has the
same information in machine-readable form.

## Building

Edit `RULES.md` or `quick-reference.html`, then run:

```
node build.mjs
```

This writes every format to `dist/`. PDFs are printed with headless Chrome or Edge (set
`CHROME` to its path if it is somewhere unusual). To copy the results into the website as
well:

```
node build.mjs --site ../hilovids-full/client/public/nomalos/rules
```

Then add a line to [CHANGELOG.md](CHANGELOG.md) and tag the release.

## License

The rules text and diagrams are licensed under
[Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE). You may copy,
share, translate and adapt them, including commercially, as long as you credit Davis
Murphy as the creator of Nomalos.
