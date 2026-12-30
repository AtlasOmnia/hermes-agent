# Adaptive pacing changed one of four runs, with no gain in passes

The adaptive rule changed the write reminder in one MuJoCo run. That file failed correctness. The passing MuJoCo file came from a run in which the adaptive rule made no change. Both G-code files failed content verification.

| Pilot | Nonempty files | Normal exits | Internal budget stops | External timeouts | Verified passes |
|---|---:|---:|---:|---:|---:|
| [G](pilot-g.md) | 4/4 | 2/4 | 2/4 | 0/4 | 1/4 |
| H | 4/4 | 0/4 | 4/4 | 0/4 | 1/4 |

H estimated the duration of a model response plus tool work from recent completed cycles. Before 35% of the turn budget elapsed, it could defer G’s call-count reminder from request 4 to at most request 6 if more than 20 estimated cycles remained. The 855-second turn budget, 900-second outer limit and final 20% reserve stayed fixed. No emergency watchdog stop occurred.

In MuJoCo block 3, H deferred at requests 4 and 5 with about 760 and 730 seconds left. The first nonempty file appeared at 249 s versus 119 s in G. The other three runs logged no change from the fixed phase at any decision. This compares decisions on the observed H histories, not the answers G would have produced.

A preliminary replay using 48 earlier traces suggested a deferral in 30. This was a design aid, not a prediction: the proxy counted serial relay requests as main cycles and could not reliably distinguish retries, auxiliary work or interrupted streams. The threshold was selected using those traces.

[Trial data](trials-h.csv): same four slots and configs as G, run later rather than interleaved. Local H tree `7a5fa82b5c7d8bd81cb21eeb3441f509a8c31228`. Times are seconds from CLI launch; first nonempty file is a polling observation. The 81 receipts totaled $0.0736736125. Both G-code failures met the stopping rule. These results do not justify adding adaptive pacing to the draft PR or drawing a general conclusion about model speed.
