#!/bin/bash
# Builds the helper that reads the notch size, listens for speech and answers AI apps.
# Usage: build.sh [arm64 | x64]   Without one, it builds for this Mac.
set -euo pipefail
cd "$(dirname "$0")"
# electron-builder and Node call Intel x64.
arch="${1:-$(uname -m | sed s/x86_64/x64/)}"
mkdir -p "../build/$arch"
swiftc -O -swift-version 5 -target "${arch/x64/x86_64}-apple-macos13.0" \
  -Xlinker -sectcreate -Xlinker __TEXT -Xlinker __info_plist -Xlinker Info.plist \
  -o "../build/$arch/ReadScriptHelper" main.swift McpServer.swift
echo "built build/$arch/ReadScriptHelper"
