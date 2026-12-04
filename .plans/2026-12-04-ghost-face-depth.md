# Optional cosmetic landmark depth documentation

Approved: C4 15:00, parent-owned Bead aerobeat-web-assembly-0rkgj and parent assembly .plans/2026-12-04-ghosts-round2.md.

Scope: document optional finite vendor-relative z in NormalizedPoseLandmark for cosmetic head estimation. Not metric/world depth, calibration anchor or scoring authority. Existing x/y/confidence, thirteen body landmarks and runtime behavior stay unchanged. Only pose-shapes.js JSDoc and this record are owned.

Steps: checkpoint before edit; add optional-z JSDoc; run npm run check; commit/push current main without force/branch changes. Parent owns vendor integration/build/recording/QA/publication.

Results: npm run check and git diff --check PASS. Only optional-z JSDoc changed; no runtime/anchor/calibration/scoring behavior. Parent notified that ordinary Capture Data upload currently sends full movement recorder bytes and needs a parent-owned non-ghost projection before rollout.
