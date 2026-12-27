# Thiswaylabs fork and upstream updates

This is the repository's authoritative maintenance workflow. The machine guide at `C:\AI\Strata-controls\Strata Fork Workflow.md` contains local launcher details; use this document for branch, publication and upstream-update policy. Current deployed revisions and verification evidence belong in [the handoff](THISWAYLABS_HANDOFF.md).

## Current layout (2026-12-27)

- `thiswaylabs` is the deployed release: upstream Strata 0.2.44 with the fork customizations. The deployed code is `460aefee3`;
  later commits that only change docs do not need a deployment.
- Live runs from `C:\AI\Strata-0.2.44`, a worktree of `C:\AI\Strata-dev` on `sync/upstream-0.2.44`. It has its own `.venv`, engines in
  `runtime\` and run configs `strata-*.json`. None of these are in Git; the configs hold the API key.
- Rollback copy: `C:\AI\Strata-0.2.31` (`c5d9c7571`), with `C:\AI\Strata-data\build\deploy-0.2.44\9-rollback.ps1`.
- `C:\AI\Strata` (0.2.0) must stay for now: the Qwen3.8 configs read `data\expert-profile.bin` from it, the Original log is written
  there, and the `Strata - Qwen` task uses it as its working directory.
- Engines are upstream's 0.1.94 cuda13 packages, not local builds: `runtime\engine-qwen4` (`strata-q4-lite-0.1.94`; it holds
  `strata.exe`) and `runtime\engine` (`strata-engine-0.1.94`, Qwen3.8). `STRATA_Q4LITE_VISION` is no longer used.
- Qwen4 models are converted for the main engine, one folder per model, under `C:\AI\Strata-data\packs\qwen4-main`. Do not run upstream's
  `strata models move-to-main`: it would put the official and the abliterated Balanced in one folder.
- The browser page (`terminal/serve/web`) and its tests are this fork's own. Upstream's 0.2.41 redesign is not included.
- Models: Qwen4 Balanced-v3 abliterated (autostart default), official Qwen4 Balanced-v3, and Qwen3.8 Original/SC117/IQ3_XXS.
  In-chat switching works within Qwen3.8; switching between the families uses the `Switch to ... .cmd` files.
- The `Start Strata Dev` launchers are retired and have no replacement yet.

## Next upstream update (current procedure)

1. Start from `origin/thiswaylabs`, never from an older local or `update/*` branch.
2. Fast-forward `main` to the upstream release and push it (never force). Create `sync/upstream-<version>` from `origin/thiswaylabs`, merge
   the release tag, keep the fork's page in `terminal/serve/web`, test and push.
3. Copy `C:\AI\Strata-data\build\deploy-0.2.44` to `deploy-<version>` and update its versions, engine URLs and checksums. It builds the new
   folder beside live, tests every model on port 8081, switches only if all tests pass, and restores the old version otherwise.
   `make_configs.py` there converts from the 0.2.31 configs; from 0.2.44 on, the Qwen4 configs are already converted and are copied.
4. When `report.json` says `deployed`, fast-forward `thiswaylabs` to the deployed commit. Keep the previous folder for rollback.

## Branches and publication

- `upstream` is `https://github.com/Niko1221/Strata.git`.
- `origin` is `https://github.com/ThisWayLabsAI/Strata.git`.
- `main` is a clean upstream mirror; custom changes belong on branches from `thiswaylabs`.
- `thiswaylabs` is tested stable source. Development is `C:\AI\Strata-dev`; live is `C:\AI\Strata-0.2.44`.
  (Historical: live was `C:\AI\Strata` until 2026-12-15. See "Current layout" for why that folder must stay.)
- Feature/update branches are reviewed through PRs inside the fork, targeting `thiswaylabs`. Historical local fast-forwards were published after the authentication block was resolved. Preserve that shared history with merges and normal fast-forward pushes.

Before publishing, inspect the commits and file versions being sent. Exclude keys, ignored machine configs, weights, packs, engines, outputs and local logs/backups. Verify authentication and push permission. After pushing, compare `git ls-remote origin refs/heads/thiswaylabs` with the intended stable commit; `git rev-list --left-right --count origin/thiswaylabs...thiswaylabs` should show `0 0`. Old local feature tips need no separate push when their commits are reachable from remote stable. An unmerged feature branch needs its own publication.

GitHub authentication is working as of 2026-10-17. Record actual failures if it changes; old pending-authentication notes are historical. Remote publication and local deployment are separate actions and must each be verified.

## Assess upstream before integrating

1. Verify clean development/stable state and capture live/stable commit IDs. Fetch `origin` and `upstream`; pin the upstream SHA for the review rather than using a moving target.
2. Compare commits, changed paths, release/engine requirements and upstream measurements. Separate benefits relevant to the installed model/GPU from other hardware or opt-in features. Report upstream measurements as such; local gains need local measurements.
3. Use `git merge-tree --write-tree thiswaylabs <upstream-sha>` for an initial conflict check. A clean textual merge does not establish compatibility. Run CPU tests from an isolated snapshot/worktree of the resulting merge, keeping stable/live unchanged.
4. Record the scope, findings and test results in a dated assessment. [The 2026-10-17 assessment](UPSTREAM_REVIEW_2026-10-17.md) covers the 0.1.45 candidate.

## Integrate and validate

1. Create an `update/upstream-<version>-<date>` branch from current `thiswaylabs` and merge the pinned upstream revision. Preserve commits; do not rebase published stable history.
2. Review semantic interactions even when Git reports no conflicts: model registry/identity and load cancellation; image ownership, save/restore and failure recovery; MCP finalization and local round overrides; chat/private storage; sampling and reasoning defaults; mobile controls and viewport handling.
3. Run the relevant Python mock suites and isolated browser fixtures. Include stored-setting migrations and both Original/SC117 choices. Build changed native backends using appropriate build environments/CI; the installed RTX 3090 requires a separate CUDA build and native validation. Upstream source alone is not a deployed engine.
4. For native tests, finish active live work and use the existing Stop control. Verify zero live/dev listeners and native workers before starting a development GPU server. Use one GPU owner at a time. Test chat, vision, tools, cancellation, model switching, image Generate/Edit and GPU handoff; record build options, model/context and measurements.
5. Review the candidate PR and merge into stable only after required checks pass. A clean merge or successful CPU tests alone do not authorize describing the candidate as native-validated/deployed.

## Mirror, deploy and roll back

> **Historical where it describes updating live in place.** This section was written when live was `C:\AI\Strata`, which is now
> an old copy. Each release now gets its own folder: follow "Next upstream update" above to deploy.
> The safety checks below still apply.

The clean `main` mirror may be fast-forwarded to a verified upstream revision and pushed with a normal push. This does not merge upstream into `thiswaylabs` or deploy it. If `main` has custom commits or the remote has diverged, investigate rather than rewriting it.

For runtime backend/native/config/dependency changes, check idle live, back up configs, record a rollback branch, stop with the existing control and independently verify shutdown before fast-forwarding live source. Deploy separately tested engine/dependency artifacts where required, then use the unchanged scheduled startup task. Preserve all config values except explicitly intended changes, keys, model/pack paths, GPU policy, model registry, controls and task settings. Verify health, authentication, runtime settings, models, changed flows and served assets.

Since local security maintenance on 2026-10-19, the canonical `Strata - Qwen` task uses Limited privileges. Run everyday controls normally; the background launcher refuses administrator startup. Stop requests shutdown of the specifically configured task, ends owned servers and waits for native cleanup using scoped ancestry/PID/creation checks. Independently confirm zero listeners/native workers before taking the GPU. Do not restore Highest privileges to work around a failed stop or tool environment. Local web tools use the dedicated hash-locked environment documented in the handoff and controls README; a source pull does not install or update that environment.

Documentation-only updates need no restart. Compatible HTML/CSS/JS-only updates can use the established static-file path while the Python server keeps running, after confirming the running handler reads those files afresh, idle state, preserved config hashes and served asset hashes. Python/server/native/config/package changes require restart.

Rollback restores the recorded tested source/engine and any corresponding config backup under the same coordinated shutdown/startup gate. Keep user data. Avoid force pushes, routine `reset --hard` and `clean -fdx`. Write deployment/publication results and outstanding limits into the handoff. Camera features remain experimental until their own fidelity gate is met.
