#!/bin/bash
# Builds the helper that reads the notch size, listens for speech and answers AI apps.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../build
swiftc -O -swift-version 5 -target arm64-apple-macos13.0 \
  -Xlinker -sectcreate -Xlinker __TEXT -Xlinker __info_plist -Xlinker Info.plist \
  -o ../build/ReadScriptHelper main.swift McpServer.swift
echo "built build/ReadScriptHelper"
