# What finished before the clock stopped? Hermes #165640

In this two-task experiment, setting the budget alone and adding both the terminal cap and pacing produced the same totals: **2 passes and 4 timeouts in 8 trials**. Neither beat stock on passes. The task split matters: the combined arm avoided every MuJoCo timeout but hit the cutoff on every G-code run. Four passing files came from runs that timed out.

## Results

Four trials per task per arm. A pass means the saved artifact passed local verification, not that the agent exited. Timeout means the 900-second agent window ended before exit. The two columns can overlap. Files counts trials with the target file at stop, correct or not.

| Arm | MuJoCo pass | MuJoCo timeout | G-code pass | G-code timeout | Total pass | Total timeout | Files | Mean USD/trial |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 2 | 4 | 0 | 4 | 2 | 8 | 4 | 0.01577 |
| B | 2 | 2 | 0 | 2 | 2 | 4 | 6 | 0.02041 |
| C | 1 | 2 | 0 | 3 | 1 | 5 | 4 | 0.01610 |
| D | 2 | 0 | 0 | 4 | 2 | 4 | 4 | 0.02001 |

- **A:** Hermes `de37c54f96f68e218f4018e094a66415049b5c4a`, no internal run budget.
- **B:** Same source, 855-second budget (95% of the agent window) and stock 80% reminder.
- **C:** B plus a local port of wildchaser1703’s [terminal and process wait cap](https://github.com/NousResearch/hermes-agent/pull/171128) at `e933d7c`. Source tree `ccf1f0fa5952c313c261ff94235cbfe9eaae2208`.
- **D:** C plus opening guidance and 50/75/90% elapsed checkpoints instead of the single reminder. This is the local version of [the pacing proposal](https://github.com/NousResearch/hermes-agent/pull/178748), not the later rebase. Source tree `388e34f5ce0e88e14d95db535ac095681731f359`.

## Where the time went

Of 13 G-code timeouts, none left an output file. In 12, the last model request finished more than a second beyond the cutoff. Median measured request time inside those 13 windows was about 883 seconds out of 900. In contrast, 7 of the 8 MuJoCo timeouts left files, 4 passed, and just 2 had a last response that far beyond the cutoff. For example, trial 19 first showed a nonempty file around 596 seconds and its final file passed despite the timeout. The first version was not graded separately.

This supports measuring model waits separately from tool waits. It does not establish why the provider took that long or that the terminal patch caused a model overrun. A model-wait deadline was **not** tested in any arm. The next useful comparison would hold D fixed and add only that deadline, tracking partial answers and usable artifacts as well as exit times.

## Method and limits

- FrontierHarness v1.1.0 subset: `tune-mjcf` and `gcode-to-text`, not the Lite set. Harbor task content hashes respectively `7da0fd3b906624df9eff8829ccd4f19cbb1ba967411b6d64d92b85b2f3fbdfb0` and `7dd2af04820e71ecaba96bc493cbffa16317e96816c6c8003385c034adf6c23b`.
- Custom local Docker runner using the [Harbor adapter](https://github.com/harbor-framework/harbor/pull/4866) YAML generator at `553e499`, not a full Harbor or Arena run. One ARM Linux container at a time, one CPU and 2048 MiB. Fixed randomized block order (seed 165640), each arm once in each position per task. No internet in the task containers. The host relayed chat requests to `z-ai/glm-5.3-flash` via OpenRouter, Fireworks spot/flex only, requesting max reasoning and at most 32,768 output tokens per call. Provider latency and local speed checks can vary. Do not compare these absolute scores with the leaderboard.
- The clock starts at CLI launch, excluding build and setup. Outputs were frozen at exit or cutoff. Only the target file was mounted read-only into a fresh verifier using the task’s pytest checks. This tests the file against clean inputs, not the agent’s whole filesystem; it cannot establish whether other files were edited. Missing output scored zero. The timing-sensitive MuJoCo speed test was run once per artifact.
- [Trial data](trials.csv): times in seconds. `first_nonempty_s` is first observation by polling, not time to correctness; blank means not observed. Request time sums host request intervals clipped to the trial window. Response end estimates use the receipt time relative to CLI log creation, not the last token visible to the model client. Waiting for receipts did not extend the agent window. These are estimates, not provider compute measurements.
- Scored calls totaled $0.578322115. Two interrupted G-code attempts (receipt collection and container cleanup failures) were excluded and rerun in place; their confirmed costs added $0.024765475. Total confirmed spend was $0.603087590 across 839 receipts. Two unresolved requests were conservatively reserved separately, not treated as confirmed charges. No raw prompts, answers or provider IDs are included.

Only two tasks and four attempts per cell: the differences are descriptive, not evidence of a general win. See [the original issue](https://github.com/NousResearch/hermes-agent/issues/165640).
