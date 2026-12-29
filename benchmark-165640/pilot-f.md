# Four timed trials: an earlier file did not mean a better answer

All four F trials produced a nonempty file and stopped inside Hermes before the 900-second cutoff. Only one file passed. The same four slots in [the earlier E run](deadline.md) also yielded one pass.

| Configuration | Nonempty files | Internal budget stops | External timeouts | Verified passes |
|---|---:|---:|---:|---:|
| E, first four slots only | 2/4 | 1/4 | 2/4 | 1/4 |
| F, same slots run later | 4/4 | 4/4 | 0/4 | 1/4 |

Both G-code files appeared within 258 seconds, but both failed the content check. One MuJoCo file passed all checks; the other failed only the speed check. The verifier graded the files independently of CLI exit status. All four F processes reported budget exhaustion at 865–867 seconds from launch. None needed the extra 875-second supervisor stop. That is not four normal completions.

F (local Hermes tree `e92b1986d09a3cb332fd78714ff1246873be692f` plus an external supervisor) combined caller tracing, shared deadlines with a parent reserve, shorter streams before the first file, a final save/check phase and an optional checkpoint after model-run checks. The supervisor passed the output path from the user instructions and appended generic validation guidance. No checkpoint restoration was observed. Both G-code traces included child calls. Local request events are not provider receipts and do not establish which caller caused earlier overruns.

[Trial rows](trials-f.csv) use the same model, max reasoning, provider route, resources and 855/900-second budgets as E. First nonempty time is a polling observation, not time to a correct file. The 99 F receipts totaled $0.0766781625. The relay could finish collecting a receipt after the agent stopped.

This was a small, non-interleaved pilot with several changes together, not a test of the pacing PR alone. Both G-code failures met the stopping rule, so no larger comparison followed. The useful distinction for future runs is between no file, a wrong file, and a correct file left by a stopped agent.
