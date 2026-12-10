#!/bin/zsh
# Records the iOS Simulator while Maestro runs the 8-step demo. Output: demo.mp4
# Usage: (with `npx expo start` already running) ./record-demo.sh
set -e
cd "$(dirname "$0")"
export PATH="$HOME/.maestro/bin:/opt/homebrew/opt/openjdk@17/bin:/usr/local/opt/openjdk@17/bin:$PATH"
rm -f demo.mp4
xcrun simctl io booted recordVideo --codec=h264 --force demo.mp4 &
REC=$!
sleep 2
maestro test .maestro/demo.yaml || echo "Maestro flow failed (video still saved)"
sleep 2
kill -INT $REC
wait $REC 2>/dev/null || true
echo "Saved $(pwd)/demo.mp4"
