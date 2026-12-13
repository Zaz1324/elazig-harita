#!/bin/sh
# bundle src/ into js/ (three.js is tree-shaken in)
cd "$(dirname "$0")" && rm -rf js && node_modules/.bin/esbuild src/app.js --bundle --splitting --format=esm --minify --outdir=js --entry-names=[name] --chunk-names=[name]-[hash] --legal-comments=none && node_modules/.bin/esbuild src/stone.js --bundle --format=iife --minify --outfile=assets/mermer/stone.js --legal-comments=none
# new version stamp so browsers do not keep old css/js
v=$(date +%s) && sed -i -E "s#\?v=[0-9]+\"#?v=$v\"#g" index.html
