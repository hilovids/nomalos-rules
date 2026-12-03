# Nomalos: Comprehensive Rules

Created by Davis Murphy, July 2020. This edition: version 1.0, December 2026. The latest
edition is always at [hilovids.com/nomalos/rules](https://hilovids.com/nomalos/rules).

Nomalos is an abstract strategy game involving the placement of pieces on a board.
Players maximise their territory through the construction of same-coloured islands
containing odd numbers of connected pieces. It was designed to draw the greatest
possible strategic depth from the fewest and simplest rules.

The name comes from the English *no* and the Greek ὁμαλός (*homalós*), "smooth, even".
It isn't proper Greek, but the name stuck.

An alternate rule set, Divergent Nomalos, is described in a footnote.[^divergent]

Rules are numbered so they can be cited, for example "Nomalos Comprehensive Rules v1.0,
200.3". Section 3 describes the standard game: its settings are conventions, not rules.

## Contents

1. Definitions (100)
2. The Rules (200–201)
3. The Standard Game (300)
4. Notation (400)

---

## 1. Definitions

### 100. Terms

**100.1.** A **board** is a set of **spaces**.

**100.2.** Two spaces are **adjacent** if they share an edge. On a square grid,
connections are strictly orthogonal: diagonal spaces are not adjacent.

**100.3.** Each player has their own **colour** of pieces.

**100.4.** A space is **empty**, **occupied** (it holds a piece), or **removed** (it has
been taken off the board; see 200.3).

**100.5.** An **island** is a group of pieces of one colour connected through adjacent
spaces, together with every piece of that colour connected to it. A lone piece is an
island of one.

**100.6.** An island's **size** is the number of pieces in it. An island is **odd** or
**even** according to its size.

---

## 2. The Rules

### 200. How to Play

**200.1.** Players take turns.

**200.2.** On your turn, place one of your pieces on any empty space.

**200.3.** If the piece you placed is now part of an even island, that island is removed:
its pieces, and the spaces they were on, are removed from the board. Play then
continues.

**200.4.** The game ends when every space on the board is occupied or removed.

**200.5.** When there are no more spaces to play on, the player with the most pieces on
the board wins. Removed spaces count towards no one.

### 201. Clarifications

**201.1.** Only pieces of the same colour count. If Black has a 1-piece island beside
White's 3-piece island, neither is removed.

**201.2.** Only the island containing the piece just placed is checked, including any
islands that piece joined together. No other island of either colour is removed, and a
removal never causes another.

**201.3.** A removed space can never be played on, and it connects nothing.

**201.4.** You may place a piece where it will be removed at once. You may not pass.

**201.5.** If players share the most pieces, the game is a tie.

---

## 3. The Standard Game

### 300. Conventions

These are the settings a game uses unless the players agree otherwise. Changing them
changes the setup, not the game.

**300.1.** There are two players. The player who moves first is called **White** and the
other **Black**, whatever the colour of their pieces.

**300.2.** The board is an 11 × 11 square grid, starting empty. Smaller boards such as
5 × 5 and 7 × 7 make shorter games. Other boards, such as hexagonal grids or boards whose
edges wrap around, use the same rules; spaces that share an edge are adjacent.

**300.3.** On a physical board, a removed space is covered or marked with a token of a
third colour.

---

## 4. Notation

### 400. Recording Games

**400.1.** On a square grid, columns are lettered from the left starting with `a`, and
rows are numbered from the bottom starting with `1`. The bottom-left space is `a1`.

**400.2.** A game is recorded as the spaces played, in order, numbered in rounds:
`1. f6 e6 2. g7 c3`. A move that removes an island may be marked with `*`.

**400.3.** In diagrams, the first player's pieces are open circles and the second
player's are filled. A removed space is shaded and crossed.

**400.3a** *Example:* A complete game on a 2 × 2 board.

```
Board: 2x2
1. a2 b1 2. b2* a1*
Result: 0-0, tie
```

White's second piece pairs up along the top row, and both pieces and their spaces are
removed. Black does the same along the bottom. Nothing is left.

---

## Notes for New Players

- **Count before you connect.** Add up the islands a piece would join, plus one for the
  piece itself. Odd is safe.
- **A lone piece is always safe.** It is an island of one.
- **Every game ends.** Each turn uses up one empty space, so a board of *N* spaces takes
  exactly *N* turns.
- **No solid blocks.** No island can ever be a filled 2 × 2 square or larger.

[^divergent]: **Divergent Nomalos** is an alternate rule set, and the form in which the
game was first played. When an island is removed its spaces stay, empty, and may be played
again; the game ends when every space is occupied. A Divergent game is not guaranteed to
end.
