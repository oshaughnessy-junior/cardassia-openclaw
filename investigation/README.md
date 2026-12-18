# Reproduce the two-project exercise

Run the commands in the demonstration README with Node.js 24. The offline replay and tests require no model, network or account.

| Reader | Shared recovery counts | Signal comparison | Noise control and plan |
|---|---|---|---|
| Alice in #signals | Yes | Yes | No |
| Alice in #noise | Yes | No | Yes |
| Bob in #signals | Yes | Yes | No |
| Carol in #noise | Yes | No | Yes |

A channel determines which question the agent can investigate. Bob cannot open a noise session. Carol cannot open a signal session. Alice has both memberships, but asking from one room never combines the two contexts. Anyone in the group can read published counts. Both agents use the same inclusive thresholds.

**Try a handoff with Alice offline.** Bob asks for the extra signal. Carol reads the same counts in her own project, compares noise and prepares a plan. Bob reads the independently published comparison in published.json. The controls remain outside his channel. The test checks that the published totals match both calculations. There is no automatic publication. Both teams can consult lab_guide, a fictional example that points each to its own notebook.

**Optional model trial.** In the isolated setup described in the QueueCheck README, make OpenClaw 2026.12.11 available to Node and start the network-disabled queuecheck-model container with its local Gemma 4 model. Run `node investigation/trial.mjs` from the outer directory. The script registers one tool through the OpenClaw SDK for each example session and checks the model's arguments before invoking it. A mismatch stops that trial. It uses no Slack connection or production Gateway. The model's wording can vary.

**What the fixture tests.** The project tool returns only selected counts, a newly recovered score, project guidance or a structured proposal. It accepts no paths, account names, shell commands or job submissions. Its two role lists and all raw fixtures live together in this teaching package. The exercise tests what the model can ask the tool to do. It does not provision Linux accounts.

**How a deployment would separate the projects.** The connector authenticates the sender and room. A trusted host selects the workspace and agent session from that verified pair. Give each project its own Linux group, service identity, read-only mounts and separate conversation history. Apply the room's scope even when the requester belongs to both groups. Use a lab-readable directory for approved results and a personal directory for drafts. Read permissions never authorize a job submission.

**How follow-up work starts.** The subgroup agent returns a study plan. Alice and her team decide whether to run it. They connect directly as Alice using their existing cluster access. A future chat submission would require a separately authenticated, narrowly scoped approval bound to the person, project, inputs, resource limits and exact job. There is no delegated credential or submit action in this example.

**Check the OS layer separately.** Run `sh investigation/workspaces.sh IMAGE` with a trusted local Linux Python 3.12 image that has /usr/local/bin/python3 and /bin/sh. Docker must support subordinate UIDs and GIDs. The test uses a disposable in-memory directory with no network or host mounts. It checks six identities using Linux group permissions. The two agents have read access to common results and their respective project only. Neither can modify those files. Only Alice can read her drafts. No host users are created.

The model trial and OS permission test are complementary exercises. The SDK example calculates on synthetic fixtures in memory. The Linux test independently verifies the proposed file access matrix.
