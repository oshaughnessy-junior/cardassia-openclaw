# Cardassia · Better questions, shared science

[Interactive report and films](https://oshaughnessy-junior.github.io/cardassia-openclaw/) · [Download the complete demo kit](https://oshaughnessy-junior.github.io/cardassia-openclaw/Cardassia-demo.zip)

**Start with [Alice is offline](https://oshaughnessy-junior.github.io/cardassia-openclaw/Cardassia-90.mp4)** (90 seconds, English captions). At 0:19 Bob measures the signal recovery. At 0:32 compare Docker and OpenShell on the same file. At 0:46 Carol measures the cost. At 1:07 see what happens when Bob loses access.

**Verify the experiment** in seconds with Node.js 24, offline, from the extracted kit.

```sh
node boundary/replay.mjs
node --test boundary/test.mjs
```

Expect one extra signal, three extra false alarms, and a verified record of two cross-project denials. See the [captured output](boundary/evidence.txt) and [two-Gateway setup](boundary/README.md) to reproduce enforcement. The rooms are simulated. The Gateway calls and NVIDIA OpenShell measurements ran on Cardassia.

**Full walkthrough in [Cardassia.mp4](https://oshaughnessy-junior.github.io/cardassia-openclaw/Cardassia.mp4)** (3 min 15 s). Select a chapter or turn on English captions. Collaboration.png compares the two ways of working. Project-map.png follows the permissions. The two projects, their members and their datasets are fictional.

| Time | What to look for |
|---|---|
| 0:00 | Can Bob and Carol continue working if Alice goes offline? |
| 0:17 | Trace two Slack channels through OpenClaw and Linux to different resources. |
| 0:30 | Compare common results, personal drafts and subgroup workspaces. |
| 0:44 | See how the live pilot routes a private job check. |
| 1:00 | Diagnose an input transfer failure. |
| 1:16 | Compare the same write under Docker and NVIDIA OpenShell. |
| 1:30 | Bob looks for additional signals. |
| 1:45 | Carol tests the result in the noise project. |
| 2:01 | Compare published counts without sharing private inputs. |
| 2:13 | Plan a follow-up with fresh samples. |
| 2:29 | Consult a lab resource guide. |
| 2:42 | Hand the study to the student’s authenticated team. |

**Run the experiment.** Open Signal-recovery.ipynb in Python 3 and run all four code cells. The teaching copy includes both synthetic datasets. Compare the additional recovery with the additional false alarms. What false alarm rate would your group accept? The notebook uses only the standard library and never submits work.

**Test the project boundaries.** The investigation directory contains the separate OpenClaw SDK example. The host selects a fictional user and project before offering a tool to the model. Use Node.js 24 for the offline replay and tests.

```sh
node investigation/replay.mjs
node --test investigation/test.mjs
```

**Inspect the sandbox.** QueueCheck.mp4 shows the actual tool calls and the recorded Docker and OpenShell controls. Extract queuecheck-demo.zip to find the source, synthetic scheduler fixtures, policy, recorded output and setup instructions. Run the following from the extracted queuecheck directory.

```sh
node --test test/*.mjs
```

The live pilot handles private job checks. The project analysis exercise runs separately on synthetic data. The student submits new work through their own authenticated team. An identity-bound chat submission is a possible extension. The private deployment and roster are excluded.
