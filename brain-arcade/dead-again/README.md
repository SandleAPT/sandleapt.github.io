# December event — DEAD AGAIN v0.5.0

2026-12-01~31 KST. Unofficial fan quiz adaptations, not a reproduction of the show. 10 themes: rectangle counting, heavy 13, piggy bank, auction bingo, hidden word, equation tower, HIT/STAY, gradation, point gomoku, equation signal. Reference: https://www.puzzlthink.com/ko/survival-games/devils-plan-3

State: main correct +1 piece, 5 escape; main failure -> prison (net, maze, roly, formula); prison failure -> exile (maze, formula, parcel, excluding previous prison game); recovery win -> main. Net win +1 piece. Exile failure -> 24h local cooldown; restart zero pieces. In-progress match restarts on refresh with same game type, prior pieces/phase retained. Not server-secured. Parcel excluded from prison per explicit exclusive rule.

Number net: standard opposite sum 7, enumerate valid solutions, 4% uncertain cases, five puzzles, rotated net. Maze 201..399 cells per side, 4 disconnected entrances, canvas zoom/pan, ten rounds. Not claim world record. Roly-poly: 5 pieces each, AI, 5 exchanges and 5 correct final discoveries; missed final loses. Formula: bounded complex numeric operation builder, finite sums/integrals and integer exponent/factorial, not arbitrary CAS; AI modeled knowledge, challenge after up to 8 turns, no undefined answer. Parcel: single player versus 3 simulated opponents, 5 rounds, penalty for wrong note/false review/target, highest incl tie loses; no real online play. Existing game save independent.

Tests: node brain-arcade/dead-again/event.test.cjs; node --check brain-arcade/dead-again/event.js. Actual browser/device still requires verification.

## v0.5.2
- Rectangle counting: structured 3×3 board rendered as SVG, same values used by answer generator. Existing rules unchanged.

## v0.5.3
- Number net: full 3×3×3, 4×4×4, 5×5×5 cubes; 54/96/150 visible surface cells. Each cell 1..6, repeated values allowed, directly opposed cells sum to 7. Exact 3D positions rotate with face orientation; 5 rounds, rare ambiguous or inconsistent clues, prior piece reward unchanged. Test `node brain-arcade/dead-again/cube-net.test.cjs`.

## v0.5.4
- Maze resized: prison 15–33, exile 21–39, +2 per round. High-contrast dark walls on light floor, fit with margin, larger labelled markers and zoom-to-start. Ten rounds and wrong entrance loss unchanged.

## v0.5.5
- Temporary free replay (flag `freeReplay`): elimination and escape both offer a new run immediately, zero pieces; original 24h rule retained in code and restored by setting false. December schedule unchanged. Prison defeat opens a concealed red/blue choice; each door selects a different eligible exile game, fixed until selected, excludes previous prison game. Prison and door UI conceal exile until selection.

## v0.5.6
- Red door: +1 piece, if 5 escape immediately, otherwise elimination. Blue: random eligible exile match excluding previous prison. Human-only formula duel: AI removed; without confirmed live opponent not drawn. Separate presence and invitation service required for cross-device play.

## v0.5.7
- Magic cube replaces formula in prison/exile pools. Six faces with 16 two-digit numbers each; all numbers on each face share a rotation. Choose the unique bottom that makes four side faces upright. Top/bottom orientation irrelevant. One attempt; success seal animation, failure normal event flow. Legacy formula saved IDs migrate to magic. Existing pieces unchanged.

## v0.5.8
- Visual pass: shared SVG art, nine main-match problem diagrams using generated values, parcel illustration, roly-poly rabbit reveal and explicit continue for both sides and final guess; other rules unchanged.

## v0.5.9
- Roly-poly: both rabbit positions hidden; successful guess reveals briefly then automatically conceals and uniformly reshuffles that side, same attacker tries again. Miss passes the turn; five completed back-and-forth turns restore the original arrangement for final guess. No manual defense or position text. Five final discoveries still win.

## v0.6.0
- Roly-poly correction: show both boards. On hit, selected target rabbit stays revealed and only attacker's board is concealed/shuffled. On miss, both boards are concealed/shuffled before the turn changes. AI uses mirrored rules. A revealed rabbit cannot be selected again; same attacker continues after hit. Original arrangement after five exchanges remains.

## v0.6.1
- On AI hit, hide the chosen index and wait for the human to choose one of their own five pieces. Correct defense shuffles only the human board; incorrect defense shuffles both. After the defense and shuffle the next exchange begins. No automatic AI retry or revealed own position before the choice.

## v0.6.2
- Five total alternating attack opportunities (not five exchanges). Attack alone never shuffles; a miss completes the opportunity unchanged. A hit triggers a blind defense guess by the defender, bot or human. Defense hit shuffles defender's deck only; defense miss shuffles both. End opportunity once, switch attacker. After five, restore original layout for final guess; five final discoveries win as before.

## v0.6.3
- Only wrong attack or blind defense guesses consume one of five shared chances. Correct guesses preserve chances; defender-only shuffle and turn alternation remain. Five errors restore initial layout; five final discoveries win.

## v0.6.4
- Roly-poly result pacing: human attack/defense 5s, bot hit 3s, bot miss 5s, 0.55s bot defense thinking and 0.65s shuffle animation. Bot hit hides position and unlocks own-deck choice after 3s. Result screen displays a rest progress bar. Chance and shuffle rules unchanged.

## v0.6.6
- Roly-poly correction: each correct attack or defense consumes one shared chance immediately; wrong guesses consume none. Count clamps at zero; finish pending defense and restore original arrangement at zero. Existing waits, shuffle rules and five final discoveries remain.

## v0.6.7
- Roly-poly: show AI-selected slot number and neutral dashed outline on own board, without flipping the selected piece. Show overall hit/miss separately. Keep highlight during defense selection and clear on resolution. Note: a hit plus the selected index logically identifies the rabbit; this is intentional per requested information display. Other rules unchanged.

## v0.6.8
- Fix last-defense feedback: actual chance deduction returned by rolySpend and retained with reveal; correct defense at zero displays no additional deduction. Both bot/human branches finish defense and existing waits/shuffles before original-layout guess. Regression: `node brain-arcade/dead-again/roly-zero-defense.test.cjs`; no persistence or rule changes.

## v0.6.9
- Hide AI rabbit-hit slot number and highlight, including the activity log; keep only the hit announcement until human defense. AI miss still displays its chosen slot. No rule, timing or save changes.

## v0.7.0
- Roly-poly redesigned: opponent-deck attack never spends/shuffles; defender blindly selects own deck. Defense hit captures both positions before decrement, then shuffles both; miss shuffles defender only. Five snapshots feed one memory race, human order 1,2,3,4,5; bot 1,3,2,4,5; each miss retries same record, first five correct wins. AI memory hit probability 15%. Original wait timings and storage schema retained. Older zero-defense behavior superseded; consolidated regression `node brain-arcade/dead-again/roly-shuffle.test.cjs`.

## v0.7.1
- Only wrong own-deck defense guesses consume a shared chance and record both pre-shuffle rabbit positions; correct guesses retain the chance. Existing hit=both shuffle, miss=defender-only shuffle, attack rules, memory race, timings and storage unchanged.

## v0.7.2
- HIT, STAY main match now uses a 35-card deck, 5–12 limit, 3 initial cards, choose one to reveal, repeated HIT/STAY against 4 AI, visible drawn cards and showdown. No wagering, one-round event adaptation; exact ties share first place. All-bust nearest above and more-cards tie-break supported. Legacy numeric quiz API kept for compatibility; live match no longer uses it. Save key unchanged.

## v0.7.3
- Victory mark (`victoryMark: true`) awarded on escape, including legacy escaped saves and red-door escape; retained across replays/cooldown. Next-event use unspecified. Live rectangle match uses 5–6 irregular grids, zero cells and typed answers. Signal: 9-character valid equations, duplicate-aware feedback, 10 guesses. Gradation: seven sorted cubes, sum <=30, at most two per number, seven rounds and tie rematch. Six other event challenge adaptations: stack penalty, coin memory, constrained bingo purchases, semantic clue word, block expression, tactical point gomoku. Legacy quiz API retained. Not exact broadcast simulation. References https://www.puzzlthink.com/ko/survival-games/devils-plan-3 and individual guides.

## v0.7.4
- Tower: 12 offline BFS-certified 4-move puzzles, 9 blocks/4 piles, top bundle move/reverse, 4–5 floors, 5 moves maximum, three distinct puzzles per match. Event adaptation: independent starting layouts, no multiplayer buzzer. Point gomoku: empty 11×11 board, alternating consecutive empty triples, hidden precommitted AI bids (abstract points), minimum 1, half carry, nonchooser tie, exact five, equal five counts/no triples rematch. Other event rules and save keys unchanged. References: https://www.puzzlthink.com/ko/equation-tower and https://www.puzzlthink.com/ko/point-omok.
