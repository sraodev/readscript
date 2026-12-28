#!/bin/bash
# Builds the helper that reads the notch size and listens for speech.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../build
swiftc -O -swift-version 5 -target arm64-apple-macos12.0 \
  -Xlinker -sectcreate -Xlinker __TEXT -Xlinker __info_plist -Xlinker Info.plist \
  -o ../build/ReadScriptHelper ReadScriptHelper.swift
echo "built build/ReadScriptHelper"
