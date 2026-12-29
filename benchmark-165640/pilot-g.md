# Does a reminder to check the saved file improve correctness?

One file passed in each four-run pilot. G exited normally twice, but only one of those two files passed. Neither pilot reached the external 900-second cutoff.

| Pilot | Nonempty files | Normal exits | Internal budget stops | External timeouts | Verified passes |
|---|---:|---:|---:|---:|---:|
| [F](pilot-f.md) | 4/4 | 0/4 | 4/4 | 0/4 | 1/4 |
| G | 4/4 | 2/4 | 2/4 | 0/4 | 1/4 |

G added a reminder on the next eligible main request after observing a changed output. It asked the agent to check the actual file against the requested format and to measure any numeric target. It did not supply a solution or verifier feedback. G used local tree `813bc5235e8d95431e691e66fa2d8fe5f217cf79` and the F supervisor. The same four slots ran later with matching configs, max reasoning and 855-second turn budgets, not an interleaved comparison. No causal conclusion follows from four runs.

Both MuJoCo runs exited normally. Block 3 passed and block 4 failed only speed, reversing the passing slot from F. Both G-code runs stopped on the internal budget and failed content verification. The supervisor restored a model-marked checkpoint for the passing MuJoCo run and the failing block 4 G-code run. A checkpoint is not independent verification. We did not grade the pre-restore versions, so we cannot say whether restoration helped or hurt.

[Trial data](trials-g.csv): elapsed seconds from CLI launch, first nonempty file observed by polling, reported cost per trial. No emergency watchdog stops. The 101 G receipts totaled $0.0806523625. Both G-code failures met the pilot stopping rule. No larger run followed.
