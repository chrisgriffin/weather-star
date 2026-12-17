# Spec: add the fleet's Evaluator and @claude stubs

Issue: #13. Ops half: the operator's add-target work.

## Overview

weather-star becomes a full fleet target, which needs the two thin workflow stubs every target carries so its PRs get the Evaluator and `@claude` reaches the operator.

## Success criteria

- [x] `.github/workflows/evaluator-gate.yml` calls the shared Evaluator gate with the fleet secrets.
- [x] `.github/workflows/claude-mention.yml` calls the shared mention responder with `target: weather-star`.
- [x] **Runnable:** `grep -c 'target: weather-star' .github/workflows/claude-mention.yml` prints `1`.
