export type FAQ = {
  question: string
  answer: string
}

export type Feature = {
  icon:
    | "custom"
    | "sidebar"
    | "player"
    | "signin"
    | "library"
    | "queue"
    | "link"
    | "media"
    | "themes"
    | "keyboard"
    | "sleep"
    | "integrations"
  title: string
  body: string
  /** A cropped screenshot shown beside the feature (1200 × 750 unless given),
   *  with an optional dark-mode version shown in the dark theme. */
  image?: {
    src: string
    dark?: string
    alt: string
    width?: number
    height?: number
  }
  /** Small tags over the feature, e.g. "New in 2.4" or "Experimental". */
  tags?: string[]
}

/** Every app, in nav order. */
export const APPS = ["cherry", "fuji"] as const
export type Project = (typeof APPS)[number]

export const site = {
  name: "inane",
  domain: "inane.tools",
  description:
    "The home of Cherry, a YouTube Music desktop client, and Fuji, an iCloud Photos client for Windows and Linux. Software and design by one person.",

  url: "https://inane.tools",

  maker: {
    name: "inane",
    href: "https://github.com/inane-tools",
    x: "https://x.com/inanetools",
    youtube: "https://www.youtube.com/@inanetools",
  },

  fuji: {
    name: "Fuji",
    description: "An iCloud Photos client for the rest of us.",
    /** Under the icon at the top of the app's page. */
    tagline: "An iCloud Photos client for the rest of us.",
    platforms: ["Windows", "Linux"],
    screenshots: { light: "/fuji-light.webp", dark: "/fuji-dark.webp" },
    version: "v1.1.1",
    codename: "Gaifū Kaisei",
    repo: "https://github.com/inane-tools/fuji",
    releases: "https://github.com/inane-tools/fuji/releases/tag/v1.1.1",
    downloads: {
      windows:
        "https://github.com/inane-tools/fuji/releases/download/v1.1.1/fuji-windows-x86_64-setup.exe",
      appimage:
        "https://github.com/inane-tools/fuji/releases/download/v1.1.1/fuji-linux-x86_64.AppImage",
      flatpak:
        "https://github.com/inane-tools/fuji/releases/download/v1.1.1/fuji-linux-x86_64.flatpak",
    },
    about: [
      "Apple makes Photos only for its own platforms. On Windows, iCloud for Windows just syncs a folder, and Linux has nothing. I wanted a real photo library app instead, so I made one: browse, search, view, play, download and upload your iCloud library, without a Mac.",
      "Fuji is written in Rust with GPUI, the UI framework behind the Zed editor. Each minor version is named after one of Hokusai's Thirty-six Views of Mount Fuji; 1.0 was Kanagawa-oki, The Great Wave off Kanagawa, and 1.1 is Gaifū Kaisei, Fine Wind, Clear Morning (the Red Fuji).",
    ],
    /** Word for word what the app shows on its welcome screen. */
    disclaimer:
      "Fuji is an unofficial client and is not affiliated with, endorsed by, or associated with Apple Inc. Apple, iCloud, iCloud Photos and iPhone are trademarks of Apple Inc. Fuji signs in with your own Apple Account and talks to Apple's services the way icloud.com does. You are responsible for how you use Fuji and for any consequences, including any effect on your account or your photos. The software is provided as is, without warranty of any kind.",
    features: [
      {
        icon: "sidebar",
        title: "Your whole library",
        body: "A justified mosaic under month and day headers, with a zoom slider and a timeline scrubber for jumping through the years. It opens instantly from a cached index and refreshes in the background.",
        image: {
          src: "/features/fuji-library-light.webp",
          dark: "/features/fuji-library-dark.webp",
          alt: "Fuji's library, with photos grouped under month and day headers",
        },
      },
      {
        icon: "library",
        title: "Collections",
        body: "Memories, albums, shared albums and media types, from Videos and Live Photos to Panoramas and Screenshots, plus Hidden and Recently Deleted.",
        image: {
          src: "/features/fuji-collections-light.webp",
          dark: "/features/fuji-collections-dark.webp",
          alt: "Fuji's collections, with memories and albums shown as photo tiles",
        },
      },
      {
        icon: "media",
        title: "Viewer",
        body: "Full-size photos with zoom and pan, videos with sound and Live Photos in motion, with the camera, lens, exposure, location and the app that saved it.",
      },
      {
        icon: "queue",
        title: "Search",
        body: "By date, type, favourites or file name as you type. Paired with your iPhone, searches like “dog” or “beach” use its on-device index too.",
      },
      {
        icon: "keyboard",
        title: "Photos out and in",
        body: "Copy, download originals and drag photos out to other apps. Upload with the button, by dropping files or folders, or by pasting.",
      },
      {
        icon: "custom",
        title: "Favourites and deleting",
        body: "Favourite photos, and delete with a few seconds to undo. Changes made on your other devices show up within seconds.",
      },
      {
        icon: "themes",
        title: "Looks like it belongs",
        body: "Light and dark mode, Windows' accent colour or Apple's blue, and a custom title bar that still snaps and drags like any window.",
      },
      {
        icon: "integrations",
        title: "Updates",
        body: "Windows and AppImage builds check GitHub for updates and install them when you choose. Flatpak updates are installed manually.",
      },
    ] satisfies Feature[],
    faq: [
      {
        question: "How do I install Fuji?",
        answer:
          "On Windows, run the x64 setup installer. It installs for your account only, with no administrator rights needed. It isn't code-signed yet, so SmartScreen may warn: choose More info → Run anyway. On Linux, make the AppImage executable and run it, or install the Flatpak bundle with flatpak install --user. Fuji isn't on Flathub.",
      },
      {
        question: "How do I sign in?",
        answer:
          "With your Apple Account. Fuji asks your devices to approve the sign-in, as a new browser does, and approving it also pairs Fuji with your iPhone for search. With Advanced Data Protection on, “Access iCloud Data on the Web” has to be enabled on one of your devices.",
      },
      {
        question: "Which platforms are supported?",
        answer:
          "Windows (x64) and Linux (x86_64). Video playback is Windows-only for now. macOS already has Apple's own Photos app.",
      },
      {
        question: "Who built Fuji?",
        answer:
          "Fuji is developed with LLMs, guided by my ideas, design and feedback. Claude Code with Claude Opus 5.5 has written it since the first commit, with a little help from Claude Fable 5.2.",
      },
      {
        question: "Where is my data stored?",
        answer:
          "Fuji talks only to Apple's iCloud services, with no telemetry and no server of its own. It also asks GitHub for new releases, which you can turn off in Settings → About. Session tokens and keys live in the system's credential store, and thumbnails, previews and the index are cached locally; Settings can clear them.",
      },
      {
        question: "What isn't there yet?",
        answer:
          "Hiding photos, adding to albums, People and Trips (which aren't on the web), and the iCloud Shared Library.",
      },
    ] satisfies FAQ[],
  },

  cherry: {
    name: "Cherry",
    description: "A YouTube Music desktop client. Your music, my way.",
    /** Under the icon at the top of the app's page. */
    tagline: "Your music, my way.",

    about: [
      "Cherry is a YouTube Music desktop client, it features a completely custom frontend that speaks directly to YouTube Music's internal Innertube API, Cherry uses the same endpoints that the official YouTube Music Web app does.",
      "Cherry 2.0 uses Electron + Chromium, Svelte 5, TypeScript and Tailwind v4, bringing the same renderer to Windows, macOS and Linux.",
    ],
    platforms: ["Windows", "macOS", "Linux"],
    version: "v2.4.0",
    codename: "Wakkanai",
    /** Word for word what the app shows on its welcome screen. */
    disclaimer:
      "Cherry is an unofficial client and is not affiliated with, endorsed by, or associated with YouTube, Google or YouTube Music. All trademarks and content belong to their respective owners. Cherry needs your own account and a valid Premium subscription to play music. You are responsible for how you use Cherry and for any consequences, including any effect on your account. The software is provided as is, without warranty of any kind.",

    repo: "https://github.com/inane-tools/cherry",
    releases: "https://github.com/inane-tools/cherry/releases/latest",
    /** Cherry's FlatPark listing, the first Linux option. */
    flatpark: "https://flatpark.org/apps/tools.inane.cherry.electron/",
    downloads: {
      macArm64:
        "https://github.com/inane-tools/cherry/releases/download/v2.4.0/Cherry-2.4.0-mac-arm64.dmg",
      macIntel:
        "https://github.com/inane-tools/cherry/releases/download/v2.4.0/Cherry-2.4.0-mac-x64.dmg",
      windows:
        "https://github.com/inane-tools/cherry/releases/download/v2.4.0/Cherry-Setup-2.4.0-x64.exe",
      flatpak:
        "https://github.com/inane-tools/cherry/releases/download/v2.4.0/Cherry-2.4.0-x86_64.flatpak",
      appimage:
        "https://github.com/inane-tools/cherry/releases/download/v2.4.0/Cherry-2.4.0-x86_64.AppImage",
    },

    features: [
      {
        icon: "library",
        title: "Your library",
        tags: ["New in 2.4"],
        body: "A Library page with every playlist and folder in a grid, in your sidebar order or A to Z. Pin favourites, open folders in place, and create playlists with custom covers.",
        image: {
          src: "/features/cherry-library.webp",
          alt: "Cherry's Library page with playlists and folders in a grid",
          width: 1165,
          height: 830,
        },
      },
      {
        icon: "player",
        title: "The big player",
        tags: ["Reworked in 2.4"],
        body: "The player fills the window with the artwork, queue or lyrics, and the title bar doubles as the seek bar. On wide windows the lyrics sit beside the album art and follow the song line by line.",
        image: {
          src: "/features/cherry-player.webp",
          alt: "Cherry's big player with the album art beside the song's timed lyrics",
          width: 1687,
          height: 1095,
        },
      },
      {
        icon: "media",
        title: "Music videos, with lyrics",
        tags: ["New in 2.4", "Experimental"],
        body: "Music videos play up to 1080p in the big player, with synced lyrics as captions that fill with colour as each line is sung. The timings are hit or miss for a lot of videos (thanks, YouTube), so Cherry only uses lyrics timed to the video itself and says so when there are none.",
        image: {
          src: "/features/cherry-video.webp",
          alt: "A music video playing in Cherry with its synced lyrics shown as captions over the video",
          width: 1687,
          height: 1095,
        },
      },
      {
        icon: "queue",
        title: "Song, lyrics & queue",
        body: "A sidebar beside everything you browse: the playing song with its credits, its lyrics, and your queue. Drag its edge to resize it, and put it on either side of the window.",
        image: {
          src: "/features/cherry-sidebar.webp",
          alt: "Cherry's sidebar on the Song tab, with the cover art, title and credits of the playing song",
          width: 928,
          height: 820,
        },
      },
      {
        icon: "link",
        title: "Search",
        body: "Search the whole catalogue or paste a YouTube link, and narrow it to songs, artists, albums or playlists.",
        image: {
          src: "/features/cherry-search.webp",
          alt: "Cherry's search with results for Ado and chips for songs, artists, albums and playlists",
          width: 938,
          height: 848,
        },
      },
      {
        icon: "themes",
        title: "Light & dark",
        body: "Follow your system or pick a theme, then choose how much of the artwork's colour washes the window, Neutral, Subtle or Rich, and your own accent.",
        image: {
          src: "/features/cherry-themes.webp",
          alt: "Cherry's home screen cut diagonally, the dark theme on the left and the light theme on the right",
          width: 1689,
          height: 1097,
        },
      },
      {
        icon: "signin",
        title: "Sign in & accounts",
        body: "A welcome screen walks you through signing in, and brand accounts are a switch away in the account menu. Sign-ins are kept in your system's secure storage.",
      },
      {
        icon: "media",
        title: "Desktop controls",
        body: "Media keys, keyboard shortcuts, tray controls and a sleep timer. Hide Next or Volume from the player bar, or add Add to playlist and More options.",
      },
      {
        icon: "custom",
        title: "Every language",
        body: "Onest throughout, with bundled fonts for Japanese, Korean and Chinese that load only when a page needs them.",
      },
      {
        icon: "integrations",
        title: "Discord & Last.fm",
        body: "Share what's playing on Discord and scrobble your listening to Last.fm.",
      },
      {
        icon: "integrations",
        title: "Updates",
        body: "Windows and AppImage builds check GitHub for updates. FlatPark and other Flatpak installs update with flatpak update, and macOS updates are installed manually.",
      },
    ] satisfies Feature[],

    faq: [
      {
        question: "How do I install Cherry on macOS?",
        answer:
          "Download the Apple Silicon (arm64) or Intel (x64) DMG for your Mac, open it and drag Cherry into Applications. Builds are ad-hoc signed and not notarized, so macOS may ask you to allow Cherry in System Settings → Privacy & Security. Updates are manual: quit Cherry and replace the app in Applications. Your settings and local data are kept; Keychain access or sign-in may need approval again.",
      },
      {
        question: "How do I install Cherry on Linux?",
        answer:
          "The easiest way is FlatPark, a Flatpak remote that repackages Cherry's own AppImage from each GitHub release, pinned by checksum, within minutes of the release. Add it with flatpak remote-add --if-not-exists --user flatpark https://dl.flatpark.org/flatpark.flatpakrepo, then run flatpak install --user flatpark tools.inane.cherry.electron. It updates with flatpak update. You can also download the AppImage, which updates itself, or the .flatpak bundle from GitHub Releases.",
      },
      {
        question: "How do I move from Cherry 1.x?",
        answer:
          "Keep the old Cherry installed until migration is finished. Close it, install the current version, accept the welcome-screen disclaimer and choose Migrate from 1.x. Check your imported settings, pins, folders and sign-ins, then uninstall the old Cherry if you want. Cherry 1.x was a Tauri app and can't update itself to 2.x.",
      },
      {
        question: "Why does Cherry exist?",
        answer:
          "Cherry was made because I think that the current YouTube Music player app is offensively bad. The catalogue of songs on YouTube is unparalleled but the app is so bad that I personally do not want to use it purely for that reason.",
      },
      {
        question: "Who built Cherry?",
        answer:
          "Cherry is developed with LLMs, working from my ideas, design and feedback. DeepSeek generated much of the original code through 1.4, Codex contributed from 1.4.2 to 2.2, and Claude Code has contributed since 2.2.1. jannuary's fork added a code audit, tests, keyboard shortcuts, the sleep timer and the repeat button. The icon is my own work in Figma.",
      },
      {
        question: "Do I need a YouTube Music account?",
        answer:
          "Technically no. Cherry can play without an account, but I've gated playback behind sign-in for now, so you'll need to sign in with an account that has a YouTube Premium or YouTube Music Premium subscription to use it.",
      },
      {
        question: "Which platforms are supported?",
        answer:
          "Cherry is available for Windows and Linux (x86_64), and macOS on Apple Silicon (arm64) and Intel (x64). Windows has a setup installer, Linux has FlatPark plus Flatpak and AppImage downloads, and macOS has DMG installers.",
      },
      {
        question: "Where is my data stored?",
        answer:
          "Saved sign-ins are encrypted with OS secure storage. Settings, credentials and caches stay in Cherry's local profile, and there is no telemetry. Linux needs a secure keyring; without one, sign-in lasts only for the current session.",
      },
    ] satisfies FAQ[],
  },
}
