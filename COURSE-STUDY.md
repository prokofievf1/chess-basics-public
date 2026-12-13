# Course interaction study

Observed in Chrome, December 2026. These are black-box observations from particular
courses, not a specification of Chessable's internal scheduler. The descriptions
below record the screen comparisons without publishing private course screenshots.

| Screen | Observed in the browser | Chess Basics behavior |
| --- | --- | --- |
| [Yusupov chapter](https://www.chessable.com/learn/19145/1064556/5/w) | The left rail distinguishes examples and exercises. The middle board stays fixed as the right score scrolls. A move inside a variation selects a branch. Next follows that branch to its end. | The reader links score and board and offers an explicit return to the branch point. The adjacent recall task uses the same position. |
| [Capablanca exercise](https://www.chessable.com/learn/19145/2507524/13) | On reopening, only the side to play was shown. Hint circled a4 without revealing b5. Asking for the answer moved the queen and displayed the reasoning. Next restored the original position without the circle. Replaying Qb5 completed the exercise with 0% accuracy for this attempt. | A second hint demonstrates the move. Try without help returns to that position. Completion and first-pass accuracy are reported separately. An alternative legal move is distinguished from the recorded game move. |
| [Opening chapter](https://www.chessable.com/course/450072/1) | Learned and due counts can both equal the full chapter size. Review opened a black-oriented board with no solution in the quiz panel. Course settings included key moves, repetitions and alternative good moves. | Imported routes retain annotations. Single-position probes do not change the review queue. Other recorded repertoire choices prompt a retry without a new mistake. |
| [Endgame overview](https://www.chessable.com/course/5193) | Chapter cards show learned fractions and due counts. The queen versus pawn chapter mixes informational View entries and Learn entries. The planner uses six horizons from now to seven days. | The opening planner counts trainable routes only, excludes paused lines from the due queue and refreshes on time boundaries. |
| [Difficult moves](https://www.chessable.com/difficult-moves/) | Selecting a row populates a board and a distribution of correct and incorrect moves. Sorting includes attempts, mistakes, accuracy and recency. | Course-scoped history previews the position and recorded moves. Old aggregate-only attempts remain unattributed. Retry opens at the chosen decision. |

## Local design choices and limits

- The opening interval ladder is 4, 24, 72, 168, 336, 720, 1440 and 2880 hours. These are local choices. Observed forecast counts cannot identify a private algorithm.
- First-pass accuracy counts distinct tested decisions. Asking for a hint or missing a move marks that decision assisted. A guided walkthrough alone is not an independent answer. Repeat attempts can complete a decision without changing that first result.
- The alternative Nb5 returned to the starting position in the observed exercise. The transient message and the exact cause of the final score could not be isolated. No assumption is made about penalties for every legal alternative.
- Game-specific summaries and position-based explanations serve different purposes. An attack arrow shows a line of attack, not a claim of engine superiority. Imported comments retain their original language.
- The model-game retry queue is per decision. It does not award XP or replicate a paid platform's timing, account statistics or private course content. Cloud conflict tests use isolated clients and a simulated service.
