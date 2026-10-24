export type Platform = "windows" | "macos" | "linux" | "mobile" | "unknown"

type PlatformHints = {
  userAgent?: string
  platform?: string
  userAgentPlatform?: string
  maxTouchPoints?: number
}

// OS detection only: browsers do not reliably expose a Mac's CPU architecture.
export function detectPlatform(hints: PlatformHints): Platform {
  const agent = hints.userAgent ?? ""
  const platform = hints.userAgentPlatform || hints.platform || ""
  if (
    /Android|iPhone|iPad|iPod/i.test(agent) ||
    (/Mac/i.test(platform) && (hints.maxTouchPoints ?? 0) > 1)
  )
    return "mobile"
  if (/CrOS/i.test(agent) || /Chrome OS/i.test(platform)) return "unknown"
  if (/Windows|Win32|Win64/i.test(`${platform} ${agent}`)) return "windows"
  if (/macOS|MacIntel|MacPPC|Macintosh|Mac OS X/i.test(`${platform} ${agent}`))
    return "macos"
  if (/Linux/i.test(`${platform} ${agent}`)) return "linux"
  return "unknown"
}
