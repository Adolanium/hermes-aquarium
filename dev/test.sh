#!/bin/sh
set -eu
mkdir -p .test
unset ELECTRON_RUN_AS_NODE
node dev/build.mjs
here=$PWD
cd ../../hermes-agent/apps/desktop
node_modules/.bin/playwright test --config "$here/dev/playwright.config.ts" "$@"
