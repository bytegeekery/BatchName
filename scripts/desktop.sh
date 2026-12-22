#!/usr/bin/env bash
set -euo pipefail
mkdir -p bin
if ! test -f bin/neutralino-win_x64.exe || ! test -f bin/neutralino-mac_universal || ! test -f bin/neutralino-linux_x64; then
  curl -fLsS --retry 3 https://github.com/neutralinojs/neutralinojs/releases/download/v6.11.0/neutralinojs-v6.11.0.zip -o bin/neu.zip
  echo "6f79cd5ade98a2c8bf0aefcf6f598d33ef8b7a3687fcabbe862f07ccec34c39e  bin/neu.zip" | shasum -a 256 -c -
  unzip -jo bin/neu.zip neutralino-win_x64.exe neutralino-linux_x64 neutralino-mac_universal -d bin
fi
chmod +x bin/neutralino-linux_x64 bin/neutralino-mac_universal
npm run build
node_modules/.bin/neu build --embed-resources
