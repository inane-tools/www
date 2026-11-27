import assert from "node:assert/strict"
import test from "node:test"
import { parseRelease, loadRelease } from "../app/lib/releases.ts"

function fixture(project, name, names) {
  const prefix = `https://github.com/inane-tools/${project}/releases/`
  return {
    tag_name: "v1.0.0",
    name,
    html_url: `${prefix}tag/v1.0.0`,
    draft: false,
    prerelease: false,
    assets: names.map((name) => ({
      name,
      state: "uploaded",
      browser_download_url: `${prefix}download/v1.0.0/${name}`,
    })),
  }
}

test("Board uses the canonical tag and its repository codename", () => {
  const release = parseRelease(
    "board",
    fixture("board", "1.0 Tottori", ["Board_1.0.0_x64-setup.exe"])
  )
  assert.equal(release.label, "v1.0.0 Tottori")
  assert.match(release.downloads.windows, /Board_1\.0\.0_x64-setup\.exe$/)
})
test("Cherry maps actual assets to the right platform and excludes updater metadata", () => {
  const release = parseRelease(
    "cherry",
    fixture("cherry", "v1.0.0 Utashinai", [
      "Cherry-Setup-1.0.0-x64.exe",
      "Cherry-1.0.0-mac-arm64.dmg",
      "Cherry-1.0.0-mac-x64.dmg",
      "Cherry-1.0.0-x86_64.AppImage",
      "Cherry-1.0.0-x86_64.flatpak",
      "Cherry-Setup-1.0.0-x64.exe.blockmap",
    ])
  )
  assert.equal(release.codename, "Utashinai")
  assert.equal(Object.keys(release.downloads).length, 5)
  assert.match(release.downloads.macArm64, /arm64\.dmg$/)
  assert.match(release.downloads.macIntel, /x64\.dmg$/)
})
test("A new release with fewer assets never inherits old or fabricated downloads", () => {
  const release = parseRelease(
    "cherry",
    fixture("cherry", "v1.0.0", ["Cherry-Setup-1.0.0-x64.exe"])
  )
  assert.equal(release.label, "v1.0.0 Utashinai")
  assert.equal(release.downloads.macArm64, undefined)
  assert.equal(release.downloads.flatpak, undefined)
})
test("Rejects draft, prerelease, missing assets and malformed responses", () => {
  const valid = fixture("board", "1.0 Tottori", ["Board_1.0.0_x64-setup.exe"])
  for (const payload of [
    null,
    {},
    { ...valid, draft: true },
    { ...valid, prerelease: true },
    { ...valid, assets: [] },
    { ...valid, tag_name: "nightly" },
  ])
    assert.throws(() => parseRelease("board", payload))
})
test("Rejects asset URLs from another host, repo, tag or incomplete uploads", () => {
  const valid = fixture("board", "1.0 Tottori", ["Board_1.0.0_x64-setup.exe"])
  for (const browser_download_url of [
    "https://example.com/setup.exe",
    valid.assets[0].browser_download_url.replace("/board/", "/other/"),
    valid.assets[0].browser_download_url.replace(
      "download/v1.0.0/",
      "download/v0.9.0/"
    ),
  ])
    assert.throws(() =>
      parseRelease("board", {
        ...valid,
        assets: [{ ...valid.assets[0], browser_download_url }],
      })
    )
  assert.throws(() =>
    parseRelease("board", {
      ...valid,
      assets: [{ ...valid.assets[0], state: "new" }],
    })
  )
})

function memoryStorage(initial = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next
    },
  }
}
const payload = fixture("board", "1.0 Tottori", ["Board_1.0.0_x64-setup.exe"])
const fallback = parseRelease("board", payload)

test("Loads and caches a release, then reuses it without another API request", async () => {
  const storage = memoryStorage()
  let requests = 0
  const fetch = async () => {
    requests++
    return { ok: true, json: async () => payload }
  }
  const first = await loadRelease("board", fallback, {
    fetch,
    storage,
    now: () => 1000,
  })
  const second = await loadRelease("board", fallback, {
    fetch,
    storage,
    now: () => 2000,
  })
  assert.deepEqual(first, second)
  assert.equal(requests, 2)
})
test("Expired cache refreshes and rate limiting preserves the previous valid release", async () => {
  const storage = memoryStorage(JSON.stringify({ timestamp: 0, payload }))
  const result = await loadRelease(
    "board",
    { ...fallback, label: "old bundled fallback" },
    {
      storage,
      now: () => 3600001,
      fetch: async () => ({ ok: false, status: 403 }),
    }
  )
  assert.equal(result.label, "v1.0.0 Tottori")
})
test("Network failure with no cache preserves bundled downloads", async () => {
  const result = await loadRelease("board", fallback, {
    storage: memoryStorage(),
    fetch: async () => {
      throw new Error("offline")
    },
  })
  assert.equal(result, fallback)
})
test("Blocked storage never prevents a successful GitHub update", async () => {
  const result = await loadRelease(
    "board",
    { ...fallback, label: "old" },
    {
      storage: {
        getItem: () => {
          throw new Error("blocked")
        },
        setItem: () => {
          throw new Error("blocked")
        },
      },
      fetch: async () => ({ ok: true, json: async () => payload }),
    }
  )
  assert.equal(result.label, "v1.0.0 Tottori")
})

function versioned(project, version, title = version) {
  return JSON.parse(
    JSON.stringify(
      fixture(project, title, [
        project === "board"
          ? "Board_1.0.0_x64-setup.exe"
          : "Cherry-Setup-1.0.0-x64.exe",
      ])
    ).replaceAll("v1.0.0", version)
  )
}
function sourceFor(project, names) {
  return `const ${project === "cherry" ? "CITY_CODENAMES" : "PREFECTURE_CODENAMES"} = ${JSON.stringify(names)};
const index = Math.max(0, (major - 1) * 10 + minor);`
}

test("Repo mappings resolve names without release titles and keep patch codenames stable", () => {
  assert.equal(
    parseRelease("cherry", versioned("cherry", "v2.0.0")).codename,
    "Furano"
  )
  assert.equal(
    parseRelease("cherry", versioned("cherry", "v2.0.99")).codename,
    "Furano"
  )
  assert.equal(
    parseRelease("cherry", versioned("cherry", "v2.1.0")).codename,
    "Mombetsu"
  )
  assert.equal(
    parseRelease("board", versioned("board", "v1.0.99")).codename,
    "Tottori"
  )
  assert.equal(
    parseRelease("board", versioned("board", "v1.1.0")).codename,
    "Shimane"
  )
  assert.equal(
    parseRelease("board", versioned("board", "v2.0.0")).codename,
    "Miyazaki"
  )
})
test("Release-tag source overrides a bundled mapping or an incorrect release title", () => {
  const source = sourceFor("board", ["Updated Prefecture", "Next Prefecture"])
  assert.equal(
    parseRelease("board", payload, source).codename,
    "Updated Prefecture"
  )
  assert.equal(
    parseRelease("board", versioned("board", "v1.1.0"), source).codename,
    "Next Prefecture"
  )
})
test("Malformed or executable source falls back to known repository data", () => {
  for (const source of [
    "not a mapping",
    sourceFor("board", ["Tottori"]).replace('["Tottori"]', "[runSomething()]"),
    sourceFor("board", ["Tottori"]).replace("* 10", "* 100"),
  ])
    assert.equal(parseRelease("board", payload, source).codename, "Tottori")
})
test("Fetches mappings from the released tag and preserves them in the cache", async () => {
  const storage = memoryStorage()
  const urls = []
  const fetch = async (url) => {
    urls.push(url)
    return url.includes("raw.githubusercontent.com")
      ? {
          ok: true,
          text: async () => sourceFor("board", ["Updated Prefecture"]),
        }
      : { ok: true, json: async () => payload }
  }
  const first = await loadRelease("board", fallback, {
    fetch,
    storage,
    now: () => 1000,
  })
  const cached = await loadRelease("board", fallback, {
    fetch,
    storage,
    now: () => 2000,
  })
  assert.equal(first.codename, "Updated Prefecture")
  assert.deepEqual(cached, first)
  assert.equal(urls.length, 2)
  assert.equal(
    urls[1],
    "https://raw.githubusercontent.com/inane-tools/board/v1.0.0/src/lib/app/services/release.ts"
  )
})
test("A failed source request never discards a successful release update", async () => {
  const result = await loadRelease(
    "board",
    { ...fallback, version: "v0.9.0" },
    {
      storage: memoryStorage(),
      fetch: async (url) => {
        if (url.includes("raw.githubusercontent.com"))
          throw new Error("source unavailable")
        return { ok: true, json: async () => versioned("board", "v1.1.0") }
      },
    }
  )
  assert.equal(result.version, "v1.1.0")
  assert.equal(result.codename, "Shimane")
})
test("Fuji maps its Windows and Linux assets and reads codenames from release.rs", () => {
  const assets = [
    "fuji-windows-x86_64-setup.exe",
    "fuji-windows-x86_64-setup.exe.sig",
    "fuji-linux-x86_64.AppImage",
    "fuji-linux-x86_64.AppImage.sig",
    "fuji-linux-x86_64.flatpak",
    "SHA256SUMS",
  ]
  const release = parseRelease(
    "fuji",
    fixture("fuji", "v1.0.0 Kanagawa-oki", assets)
  )
  assert.equal(release.label, "v1.0.0 Kanagawa-oki")
  assert.deepEqual(Object.keys(release.downloads).sort(), [
    "appimage",
    "flatpak",
    "windows",
  ])
  assert.match(release.downloads.windows, /setup\.exe$/)
  const source = `const VIEWS: &[(&str, &str)] = &[
    ("Kanagawa-oki", "The Great Wave off Kanagawa"),
    // a comment
    ("Gaifū Kaisei", "Fine Wind, Clear Morning"),
];
pub fn view(version: &str) {
    let index = major.saturating_sub(1) * 10 + minor;
}`
  const minor = fixture("fuji", "v1.1.0", assets)
  minor.tag_name = "v1.1.0"
  minor.html_url = minor.html_url.replace("v1.0.0", "v1.1.0")
  for (const asset of minor.assets)
    asset.browser_download_url = asset.browser_download_url.replace(
      "v1.0.0",
      "v1.1.0"
    )
  assert.equal(parseRelease("fuji", minor, source).codename, "Gaifū Kaisei")
  // Anything that doesn't look like the list falls back to the bundled names.
  assert.equal(
    parseRelease("fuji", minor, "const VIEWS = &[fetch()];").codename,
    "Gaifū Kaisei"
  )
})
