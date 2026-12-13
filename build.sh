#!/bin/sh
# bundle src/ into js/ (three.js is tree-shaken in)
cd "$(dirname "$0")" && rm -rf js && node_modules/.bin/esbuild src/app.js --bundle --splitting --format=esm --minify --outdir=js --entry-names=[name] --chunk-names=[name]-[hash] --legal-comments=none
