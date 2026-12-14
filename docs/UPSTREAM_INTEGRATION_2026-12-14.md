# Upstream integration, December 14, 2026

## Revisions

- Upstream Strata v0.2.31 and upstream main resolve to 53f58154dc32c889d34be7ccd2a0985fc4fa97c7.
- The local main branches in Strata and Strata-dev and the fork's GitHub main were fast-forwarded from dbb2d168 to 53f58154.
- The update branch starts from the November draft PR #11 at 42a39608. Merge 456eafae7 has both that commit and the release as parents.
- Stable thiswaylabs is c4152d27 on GitHub and in both clones. The live scheduled task was already stopped and was neither started nor stopped for validation.

## Fork integration

- Ported the fork server, image helpers, model registry, web library, fixtures and tests to the upstream terminal layout. Preserved uploaded-only vision, memory-only private chats and Monitor exclusion, offline registry switching, editable image references, and the mobile composer.
- Kept the fork's IndexedDB chat library as the web chat store. Upstream's separate chat list, edit/branch/rewind, queue/interruption and answer-from-stopped-thinking controls are outside this candidate's web chat.
- Kept upstream streaming keepalives, model-aware reasoning choices and IME handling. The nonstreaming image events now use the upstream OpenAI response module.
- Retained upstream's image noise and VAE options alongside the fork's reference-image arguments and cleanup.
- Moved fork helper entry points and the minimal-server workflow to the new paths. The test scratch folder contains syntax-checked Windows launcher copies under candidate-controls. The running installation's launcher files were left alone. Any later rollout needs the corresponding start, stop and switch path updates tested as part of that rollout.

## Validation

- Windows CUDA 13.3 sm_86 build of the main engine passed. The CPU CMake preset passed 205 tests and skipped five. Host typecheck and build, docs checks, and 32 Node image/Monitor tests passed. The Monitor test also reported 12 internal assertions.
- Chromium recorded 205 fixture checks across mobile chat and composer, saved-chat migration and refresh, model selection, private chat, image generation, reference editing and image uploads.
- The native gate ran offline on localhost port 8081 with a temporary key and config, the candidate build, and the installed vision helper and sd-cli. Original IQ2_XS, SC117 IQ2_XS, and IQ3_XXS each returned the expected arithmetic answer and recognized an uploaded image. A client tool call worked. File and HTTP(S) vision inputs were refused in uploaded-only mode. Private requests stayed out of Monitor.
- Native image generation produced a red cube. Reference editing changed it to blue and retained the white background. Chat resumed after both jobs. Under concurrent validation load, the server reported insufficient free RAM for the cached engine session and reread the prompt. This run establishes chat recovery, with cached-session restoration still unverified.
- Native cleanup removed the temporary config and stopped its port and workers. Hashes of the existing live and dev configs matched before and after the gate.
- Focused Python regression suite passed 146 tests and 84 subtests, with five skips. It covers the registry, server lifeline, Monitor privacy, image APIs and handoffs, web chat defaults, and tool-stream keepalive. Targeted configuration snapshots passed 14 tests and 51 subtests. The full snapshot suite timed out during its drafting matrix.
- Broad server and terminal runs reported failures before completing. The Windows Inkling and Ling mock cleanup issues, Qwen4 build identification and slot-default assertions, SYCL path tests, and two host symlink permission errors also reproduced on the clean upstream tag. The app installer gate passed the 6,409-plan matrix and the 17 build-readiness checks, then flagged four Qwen4 local-folder cases. All four reproduced on the clean upstream tag. The Python tools run exited before producing a test report. The optional PyTorch checks were not run.
- GitHub had no workflow runs recorded for the branch when checked. Qwen4 v3, a replacement picture reader, HIP, SYCL and Metal were outside the native test.
- The native harness captured the merge HEAD before the startup correction was committed. It ran with that correction present in the worktree. Later commits changed only the HTTP error test fixture and this record.

Local logs and native output are in C:\AI\Strata-data\backups\upstream-20261214. The clean upstream comparison worktree is C:\AI\Strata-upstream-baseline-20261214.
