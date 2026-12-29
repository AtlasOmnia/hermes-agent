# Does stopping model requests at the deadline help?

Adding a model-request deadline to D did not change the pass or external timeout counts. Both configurations passed two MuJoCo trials. All four G-code runs in each configuration reached the 900-second cutoff.

| Configuration | MuJoCo passes | G-code passes | External timeouts | Mean reported USD/trial |
|---|---:|---:|---:|---:|
| D: terminal cap and staged pacing | 2/4 | 0/4 | 4/8 | 0.02001 |
| E: D plus inference deadline | 2/4 | 0/4 | 4/8 | 0.01767 |

E stopped internally on three MuJoCo runs around 865–866 seconds after CLI launch. One of those three had already produced a passing file. The fourth passed and exited normally. On G-code, no nonempty target was observed in any E trial. An internal stop is not an external timeout, and neither determines the verifier result.

E (local tree `bc6ba0018cf101327cfdeb2f4fca27030d1bc0f0`) adds a local adaptation of strauss-visuals’ [inference deadline work](https://github.com/NousResearch/hermes-agent/pull/175533) to [the original D setup](README.md). The 855-second budget starts inside the turn. E used identical per-slot configs and repeated D’s task order later, not interleaved with D. This is a two-task follow-up, not a leaderboard run, a test of the pacing PR in isolation, or evidence of a cost improvement.

[Eight E trials](trials-e.csv): seconds from CLI launch; first nonempty file time is polled, blank if not seen. The 240 E receipts totaled $0.141369425. Receipt collection after cutoff did not extend the time to work.

A separate offline probe reproduced delegated agents starting a fresh clock. In a local follow-up patch, child and grandchild streams disconnected with partial output at 3.02 and 3.12 seconds with three seconds left on the parent clock. That patch was not in E. The trial logs do not establish whether delegation caused these timeouts. Recording which caller issued each late request would distinguish delegation from other paths.
