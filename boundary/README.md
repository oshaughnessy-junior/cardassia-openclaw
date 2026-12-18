# Reproduce the two-project experiment

From the **kit root**, run either or both commands with Node.js 24. No packages, credentials or network are needed.

```sh
node boundary/replay.mjs
node --test boundary/test.mjs
```

Expect 4 → 5 recoveries and 1 → 4 false alarms. The offline checker independently counts the inputs, checks the recorded policy hashes and control outcomes, and recomputes the digest of the published table. It checks consistency. Reproducing the OS decisions requires running the next section.

## Read the recording

[evidence.txt](evidence.txt) is the ordered console output from the model-driven run. The film typesets selected lines. All people, rooms, scores and membership changes in this exercise are synthetic.

* A local Gemma model selects one of two actions. The harness verifies the call, then sends it to the selected OpenClaw Gateway. Each Gateway has its own token, workspace, fixed project and native study plugin. The tool accepts no path, username, raw command or project parameter.
* For a measurement, the plugin checks the effective OpenShell policy hash before and after calling the worker. Each sandbox can read one project's inputs. Both datasets are deliberately present in the image so a missing file cannot explain the denial. They are public teaching data. Never distribute restricted inputs in an image.
* The operator checks Docker image IDs and runs the same probe as UID 1000. Docker admits the noise read and temporary directory creation. Each OpenShell sandbox admits its own read, denies the other project's read and denies the write. The worker reports EACCES and exits 23. Neither probe is a tool action. The signal measurement then succeeds again.
* The harness compares the computed table with the reviewed fixture in investigation/published.json before releasing it. The plugin also validates every field when reading it. The approved table contains counts only. Withdrawing Bob's fictional membership prevents his next request at the router. Carol retains access.

The router and Gateways share a trusted operator account. The router owns both credentials. This tests isolation of worker file access and a scripted membership transition. It does not authenticate real chat users or protect against an operator controlling Docker. Keep these profiles separate from production. No cluster submission tool is present.

## Reproduce on a dedicated Linux host

Use a private disposable account and an empty test environment. Requirements are Node 24, Bash, curl, Docker, a Landlock-capable kernel, a working [OpenShell 0.1.12](https://github.com/ai-openshell/openshell/releases/tag/v0.1.12) gateway with matching Docker driver in the default namespace, and free loopback ports 19871 and 19872. The control checks the Docker driver container names from this release. Use a trusted PATH, no personal providers or inherited Gateway credentials and no existing lab-scope images or sandboxes. Inspect the code first.

Install OpenClaw 2026.12.11 in a parent node_modules directory for SDK resolution. In a fresh extracted kit the following starts both sandboxes, then creates two private profiles and runs a deterministic Gateway exercise. Review the effective policies in the private .proof folder. Each must have the correct project read path, no writable paths, no extra network grants and the hash recorded in plugin/worker.js. On a mismatch, stop and investigate the runtime version and policy.

```sh
npm install --prefix . openclaw@2026.12.11
export PATH="$PWD/node_modules/.bin:$PATH"
openshell status
docker pull docker.io/library/node@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
cd boundary
bash setup.sh
node profiles.mjs
bash gateways.sh
```

For the **model-driven run**, choose `bash gateways.sh --model` in place of the final command. First start the isolated queuecheck-model container as described in the README inside queuecheck-demo.zip. It uses Ollama and a dedicated local Gemma 4 store. No model service port is published. The model run aborts on an unexpected call. Without the flag, the harness supplies the three expected actions directly. Both modes exercise the live Gateways, worker controls and comparison release. A run requires an unpublished state, so use a fresh private copy for another run. A rebuilt image ID may differ. Both workers and the Docker control must match within the run.

The script exits its two Gateways. In your dedicated context stop only the sandboxes created here with `openshell sandbox stop lab-scope-signals` and `openshell sandbox stop lab-scope-noise`. If you created the model container, run `docker stop queuecheck-model`. Retire the disposable environment after review. Keep .proof private. It contains operator credentials and service logs.
