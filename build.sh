#!/bin/sh
# bundle src/ into js/ (three.js is tree-shaken in); pass --dist to also write the deployable site to dist/
cd "$(dirname "$0")" && node scripts/build.mjs "$@"
