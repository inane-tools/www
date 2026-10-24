import assert from "node:assert/strict"
import test from "node:test"
import { detectPlatform } from "../app/lib/platform.ts"

test("Detects desktop systems from client hints or user agents", () => {
  assert.equal(detectPlatform({ userAgentPlatform: "Windows" }), "windows")
  assert.equal(
    detectPlatform({
      platform: "MacIntel",
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    }),
    "macos"
  )
  assert.equal(detectPlatform({ userAgentPlatform: "macOS" }), "macos")
  assert.equal(
    detectPlatform({ userAgent: "Mozilla/5.0 (X11; Linux x86_64)" }),
    "linux"
  )
})
test("Does not recommend desktop downloads on Android, iOS or desktop-mode iPads", () => {
  assert.equal(
    detectPlatform({
      userAgentPlatform: "Linux",
      userAgent: "Mozilla/5.0 (Linux; Android 14)",
    }),
    "mobile"
  )
  assert.equal(
    detectPlatform({
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
    }),
    "mobile"
  )
  assert.equal(
    detectPlatform({ platform: "MacIntel", maxTouchPoints: 5 }),
    "mobile"
  )
})
test("Keeps an unknown platform neutral rather than guessing", () => {
  assert.equal(detectPlatform({}), "unknown")
  assert.equal(
    detectPlatform({ userAgent: "Mozilla/5.0 (X11; CrOS x86_64 16000)" }),
    "unknown"
  )
})
