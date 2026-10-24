export type AppId = "cherry" | "board"
// Snapshots of src/lib/app/services/release.ts in both upstream repositories.
// Live release-tag mappings override these when GitHub is reachable.
const bundledCodenames: Record<AppId, readonly string[]> = {
  cherry: [
    "Utashinai",
    "Yūbari",
    "Mikasa",
    "Akabira",
    "Ashibetsu",
    "Sunagawa",
    "Shibetsu",
    "Fukagawa",
    "Rumoi",
    "Bibai",
    "Furano",
    "Mombetsu",
    "Nemuro",
    "Nayoro",
    "Wakkanai",
    "Abashiri",
    "Takikawa",
    "Hokuto",
    "Noboribetsu",
    "Muroran",
    "Chitose",
    "Otaru",
    "Kitami",
    "Ebetsu",
    "Kushiro",
    "Obihiro",
    "Hirosaki",
    "Tomakomai",
    "Hachinohe",
    "Hakodate",
    "Aomori",
    "Morioka",
    "Akita",
    "Naha",
    "Asahikawa",
    "Miyazaki",
    "Nagasaki",
    "Ōita",
  ],
  board: [
    "Tottori",
    "Shimane",
    "Kochi",
    "Tokushima",
    "Fukui",
    "Saga",
    "Yamanashi",
    "Akita",
    "Wakayama",
    "Kagawa",
    "Miyazaki",
    "Yamagata",
    "Toyama",
    "Oita",
    "Ishikawa",
    "Iwate",
    "Aomori",
    "Nagasaki",
    "Ehime",
    "Nara",
    "Yamaguchi",
    "Okinawa",
    "Shiga",
    "Kagoshima",
    "Kumamoto",
    "Mie",
    "Fukushima",
    "Gunma",
    "Gifu",
    "Tochigi",
    "Okayama",
    "Nagano",
    "Niigata",
    "Miyagi",
    "Kyoto",
    "Hiroshima",
    "Ibaraki",
    "Shizuoka",
    "Hokkaido",
    "Fukuoka",
    "Hyogo",
    "Chiba",
    "Saitama",
    "Aichi",
    "Osaka",
    "Kanagawa",
    "Tokyo",
  ],
}
export type Downloads = Partial<
  Record<"windows" | "macArm64" | "macIntel" | "flatpak" | "appimage", string>
>
export type Release = {
  version: string
  codename: string
  label: string
  url: string
  downloads: Downloads
}

function codenameFromRepo(
  project: AppId,
  version: string,
  source?: string
): string {
  let names = bundledCodenames[project]
  if (source && source.length < 100000) {
    const constant =
      project === "cherry" ? "CITY_CODENAMES" : "PREFECTURE_CODENAMES"
    const array = source.match(
      new RegExp(`const\\s+${constant}\\s*=\\s*\\[([\\s\\S]*?)\\]`)
    )
    // Read data only. Never execute JavaScript fetched from a repository.
    if (array && /\(major\s*-\s*1\)\s*\*\s*10\s*\+\s*minor/.test(source)) {
      const body = array[1].replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")
      const tokens = [...body.matchAll(/'([^'\\]*)'|"([^"\\]*)"/g)]
      const remainder = body.replace(/'([^'\\]*)'|"([^"\\]*)"/g, "")
      const parsed = tokens.map((match) => match[1] ?? match[2])
      if (
        /^[\s,]*$/.test(remainder) &&
        parsed.length > 0 &&
        parsed.length <= 200 &&
        parsed.every((name) => /^[\p{L}\p{M} .-]{1,80}$/u.test(name))
      )
        names = parsed
    }
  }
  const [major, minor] = version.replace(/^v/, "").split(".").map(Number)
  const index = Math.max(0, (major - 1) * 10 + minor)
  return names[index] ?? ""
}

export function parseRelease(
  project: AppId,
  input: unknown,
  codenameSource?: string
): Release {
  const data = input as Record<string, unknown> | null
  const prefix = `https://github.com/inane-tools/${project}/releases/`
  if (
    !data ||
    data.draft ||
    data.prerelease ||
    typeof data.tag_name !== "string" ||
    !/^v?\d+\.\d+(?:\.\d+)?$/.test(data.tag_name) ||
    typeof data.html_url !== "string" ||
    !data.html_url.startsWith(`${prefix}tag/`) ||
    !Array.isArray(data.assets)
  )
    throw new Error("Invalid stable release")
  const version = data.tag_name.startsWith("v")
    ? data.tag_name
    : `v${data.tag_name}`
  const name = typeof data.name === "string" ? data.name.trim() : ""
  const codename =
    codenameFromRepo(project, version, codenameSource) ||
    name.replace(/^v?\d+(?:\.\d+){1,3}\s*[-–—:]?\s*/i, "").trim()
  const downloads: Downloads = {}
  const patterns: [keyof Downloads, RegExp][] = [
    ["windows", /setup.*\.exe$|setup\.exe$/i],
    ["macArm64", /(?:mac|darwin).*arm64\.dmg$/i],
    ["macIntel", /(?:mac|darwin).*(?:x64|x86_64)\.dmg$/i],
    ["flatpak", /\.flatpak$/i],
    ["appimage", /\.AppImage$/i],
  ]
  for (const asset of data.assets) {
    if (
      !asset ||
      typeof asset.name !== "string" ||
      typeof asset.browser_download_url !== "string" ||
      !asset.browser_download_url.startsWith(
        `${prefix}download/${data.tag_name}/`
      ) ||
      asset.state !== "uploaded"
    )
      continue
    for (const [key, pattern] of patterns)
      if (pattern.test(asset.name)) downloads[key] = asset.browser_download_url
  }
  if (!Object.keys(downloads).length)
    throw new Error("No supported downloads in release")
  return {
    version,
    codename,
    label: [version, codename].filter(Boolean).join(" "),
    url: data.html_url,
    downloads,
  }
}

type ReleaseOptions = {
  fetch?: typeof fetch
  storage?: Pick<Storage, "getItem" | "setItem">
  now?: () => number
}

export async function loadRelease(
  project: AppId,
  fallback: Release,
  options: ReleaseOptions = {}
): Promise<Release> {
  const request = options.fetch ?? globalThis.fetch
  const now = options.now ?? Date.now
  let storage = options.storage
  if (!storage) {
    try {
      storage = globalThis.localStorage
    } catch {
      /* Storage may be disabled. */
    }
  }
  const key = `inane-release-v2-${project}`
  let cached:
    { timestamp: number; payload: unknown; codenameSource?: string } | undefined
  let previous: Release | undefined
  try {
    cached = JSON.parse(storage?.getItem(key) || "null") || undefined
    if (cached)
      previous = parseRelease(project, cached.payload, cached.codenameSource)
    if (
      previous &&
      cached &&
      typeof cached.timestamp === "number" &&
      now() >= cached.timestamp &&
      now() - cached.timestamp < 60 * 60 * 1000
    )
      return previous
  } catch {
    /* Invalid caches are replaced from GitHub. */
  }
  try {
    const response = await request(
      `https://api.github.com/repos/inane-tools/${project}/releases/latest`,
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
    const payload: unknown = await response.json()
    let release = parseRelease(project, payload)
    let codenameSource: string | undefined
    try {
      const tag = (payload as { tag_name: string }).tag_name
      const sourceResponse = await request(
        `https://raw.githubusercontent.com/inane-tools/${project}/${encodeURIComponent(tag)}/src/lib/app/services/release.ts`,
        { signal: AbortSignal.timeout(8000) }
      )
      if (sourceResponse.ok) {
        codenameSource = await sourceResponse.text()
        release = parseRelease(project, payload, codenameSource)
      }
    } catch {
      /* Keep the bundled mapping if release source is unavailable. */
    }
    try {
      storage?.setItem(
        key,
        JSON.stringify({ timestamp: now(), payload, codenameSource })
      )
    } catch {
      /* Caching must never prevent downloads. */
    }
    return release
  } catch {
    return previous ?? fallback
  }
}
