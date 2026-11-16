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
  /** A cropped screenshot shown beside the feature (1200 × 750), with an
   *  optional dark-mode version shown in the dark theme. */
  image?: { src: string; dark?: string; alt: string }
}

/** Every app, in nav order. */
export const APPS = ["cherry", "fuji", "board"] as const
export type Project = (typeof APPS)[number]

export const site = {
  name: "inane",
  domain: "inane.tools",
  description:
    "inane makes Cherry, a YouTube Music desktop client for Windows, macOS and Linux, Board, a Windows app for freeform boards and journals, and Fuji, an upcoming iCloud Photos client.",

  url: "https://inane.tools",

  maker: {
    name: "inane",
    href: "https://github.com/inane-tools",
    x: "https://x.com/inanetools",
    bluesky: "https://bsky.app/profile/inane.tools",
    youtube: "https://www.youtube.com/@inanetools",
  },

  fuji: {
    name: "Fuji",
    /** Not released yet: no version, downloads or links to its repository,
     *  which isn't public yet. Add `repo` here once it is. */
    upcoming: true,
    description:
      "A fast, native iCloud Photos client for Windows and Linux. Your library, without a Mac.",
    platforms: "Windows & Linux",
    screenshots: { light: "/fuji-light.webp", dark: "/fuji-dark.webp" },
    about: [
      "Apple makes Photos only for its own platforms. On Windows the official option, iCloud for Windows, syncs a folder; Linux has nothing. Fuji is a real photo library app instead: browse, search, view, play, download and upload your iCloud library, without a Mac.",
      "Fuji is written in Rust with GPUI, the UI framework behind the Zed editor. It's still in development and not released yet.",
    ],
    disclaimer:
      "Fuji is an unofficial client and is not affiliated with, endorsed by, or associated with Apple Inc. Apple, iCloud, iCloud Photos and iPhone are trademarks of Apple Inc. Fuji signs in with your own Apple Account and talks to Apple's services the way icloud.com does. You are responsible for how you use Fuji and for any consequences, including any effect on your account or your photos. The software is provided as is, without warranty of any kind.",
    features: [
      {
        icon: "sidebar",
        title: "Your whole library",
        body: "A justified mosaic under month and day headers, with a zoom slider and a timeline scrubber. The index is cached, so it opens instantly.",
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
        body: "Full-size photos with zoom and pan, video playback with sound, a filmstrip of nearby photos and an info panel with camera, lens, exposure and location.",
      },
      {
        icon: "queue",
        title: "Search",
        body: "By date, type, favourites or file name as you type. Paired with your iPhone, searches like “dog” or “beach” use its on-device index too.",
      },
      {
        icon: "keyboard",
        title: "Photos out and in",
        body: "Copy images and files, download originals, drag photos out to other apps, paste to upload, and delete with an undo.",
      },
      {
        icon: "themes",
        title: "Looks like it belongs",
        body: "Light and dark mode, Windows' accent colour or Apple's blue, and a custom title bar that still snaps and drags like any window.",
      },
    ] satisfies Feature[],
    faq: [
      {
        question: "When is Fuji coming out?",
        answer:
          "Fuji is still in development, with no release date yet. Its source code isn't public yet either; the GitHub repository will open closer to the first release.",
      },
      {
        question: "Which platforms are supported?",
        answer:
          "Fuji is being built for Windows and Linux. Linux builds aren't tested regularly yet, and video playback is Windows-only for now. macOS already has Apple's own Photos app.",
      },
      {
        question: "Does Fuji work with Advanced Data Protection?",
        answer:
          "Yes, if “Access iCloud Data on the Web” is turned on on one of your devices. Fuji uses the same web services as icloud.com.",
      },
      {
        question: "Where is my data stored?",
        answer:
          "Fuji talks only to Apple's iCloud services, with no telemetry and no server of its own. Session tokens and keys are kept in the system's credential store, and thumbnails, previews and the library index are cached locally; Settings can clear them.",
      },
      {
        question: "What isn't there yet?",
        answer:
          "Live Photo motion, most editing (favourite, hide, add to album), People and Trips, which aren't available on the web, and the iCloud Shared Library.",
      },
    ] satisfies FAQ[],
  },

  board: {
    name: "Board",
    version: "v1.0.0",
    codename: "Tottori",
    releases: "https://github.com/inane-tools/board/releases/tag/v1.0.0",
    downloads: {
      windows:
        "https://github.com/inane-tools/board/releases/download/v1.0.0/Board_1.0.0_x64-setup.exe",
    },
    description:
      "An experimental boards & journaling app. A smörgåsbord for storing all your things.",
    screenshot: "/board-screenshot.webp",
    repo: "https://github.com/inane-tools/board",
    about: [
      "Arrange notes, tasks, images, GIFs, videos, links and nested boards on an infinite canvas, or write in a block editor.",
      "Built with Tauri v2 + Rust, Svelte 5, TypeScript and Tailwind v4. Board shares its interface foundations with Cherry.",
    ],
    features: [
      {
        icon: "custom",
        title: "An open canvas",
        body: "Move and resize notes, tasks, media and files on a freeform board.",
      },
      {
        icon: "library",
        title: "Boards and journals",
        body: "Nest boards to organize your ideas, or write with headings, lists, tasks, quotes and code.",
      },
      {
        icon: "media",
        title: "Bring your files",
        body: "Drop files or folders onto the canvas. Paste or drag direct image, GIF and video links to import them locally.",
      },
      {
        icon: "link",
        title: "Tags and search",
        body: "Find content across your boards and organize it with shared, colored tags.",
      },
      {
        icon: "themes",
        title: "Make it yours",
        body: "Light and dark themes, custom accents, tinted surfaces and a movable toolbar.",
      },
      {
        icon: "keyboard",
        title: "Take things with you",
        body: "Copy text, images and files, or drag items out to other Windows apps.",
      },
    ] satisfies Feature[],
    faq: [
      {
        question: "What is Board?",
        answer:
          "A local-first space for collecting ideas and reference material, planning projects and keeping journals.",
      },
      {
        question: "Who is building Board?",
        answer:
          "inane.tools, with LLMs working from my ideas, design and feedback. DeepSeek helped with the initial app; Codex with the repository migration, code review, data-safety fixes, tests and interface refinements. Its interface comes from Cherry.",
      },
      {
        question: "Which platforms are supported?",
        answer:
          "Board is being developed for Windows. Linux and macOS are not currently release targets.",
      },
      {
        question: "Does Board need an account?",
        answer:
          "No account is required. Boards and imported files stay on your machine. Link previews and remote media use the network; your notes are not synced to a server.",
      },
      {
        question: "Where can I download Board?",
        answer:
          "Use the Windows download button to get the NSIS setup installer from GitHub Releases. Board is available for Windows.",
      },
    ] satisfies FAQ[],
  },

  cherry: {
    name: "Cherry",
    description:
      "A YouTube Music desktop client. Your music, my way.",

    about: [
      "Cherry is a YouTube Music desktop client, it features a completely custom frontend that speaks directly to YouTube Music's internal Innertube API, Cherry uses the same endpoints that the official YouTube Music Web app does.",
      "Cherry 2.0 uses Electron + Chromium, Svelte 5, TypeScript and Tailwind v4, bringing the same renderer to Windows, macOS and Linux.",
    ],
    version: "v2.3.1",
    codename: "Nayoro",
    disclaimer:
      "Cherry is an unofficial client and is not affiliated with, endorsed by, or associated with YouTube, Google or YouTube Music. All trademarks and content belong to their respective owners. To use Cherry, you need your own YouTube account. You are responsible for how you use it and for any consequences, including any effect on your account. The software is provided as is, without warranty of any kind.",

    repo: "https://github.com/inane-tools/cherry",
    releases: "https://github.com/inane-tools/cherry/releases/latest",
    downloads: {
      macArm64:
        "https://github.com/inane-tools/cherry/releases/download/v2.3.1/Cherry-2.3.1-mac-arm64.dmg",
      macIntel:
        "https://github.com/inane-tools/cherry/releases/download/v2.3.1/Cherry-2.3.1-mac-x64.dmg",
      windows:
        "https://github.com/inane-tools/cherry/releases/download/v2.3.1/Cherry-Setup-2.3.1-x64.exe",
      flatpak:
        "https://github.com/inane-tools/cherry/releases/download/v2.3.1/Cherry-2.3.1-x86_64.flatpak",
      appimage:
        "https://github.com/inane-tools/cherry/releases/download/v2.3.1/Cherry-2.3.1-x86_64.AppImage",
    },

    features: [
      {
        icon: "sidebar",
        title: "Your library",
        body: "Organise playlists in folders, pin your favourites, and create or edit playlists with custom covers.",
        image: {
          src: "/features/cherry-library.webp",
          alt: "A playlist in Cherry with its cover grid, play and shuffle buttons and track list",
        },
      },
      {
        icon: "player",
        title: "Player & lyrics",
        body: "Go fullscreen with artwork, lyrics or music videos up to 1080p. Start a mix from any song.",
        image: {
          src: "/features/cherry-player.webp",
          alt: "A music video playing fullscreen in Cherry with the song title and playback controls",
        },
      },
      {
        icon: "queue",
        title: "Search & queue",
        body: "Search the catalogue or paste a YouTube link. Drag tracks to reorder your queue and remove what you don’t want.",
        image: {
          src: "/features/cherry-search.webp",
          alt: "Cherry search results for a song, filtered by songs, artists, albums and playlists",
        },
      },
      {
        icon: "themes",
        title: "Light & dark themes",
        body: "Follow your system theme or choose your own, with artwork colours, custom accents and tinted surfaces.",
        image: {
          src: "/features/cherry-themes.webp",
          alt: "Cherry appearance settings with system, light and dark themes, accent colours and surfaces",
        },
      },
      {
        icon: "media",
        title: "Desktop controls",
        body: "Use media keys, keyboard shortcuts and tray controls. Set a sleep timer for when you want playback to stop.",
        image: {
          src: "/features/cherry-controls.webp",
          alt: "Cherry keyboard shortcut settings for playback, seeking, volume and search",
        },
      },
      {
        icon: "signin",
        title: "In-app sign in",
        body: "Sign in to YouTube Music and switch between accounts. Saved sign-ins use your operating system’s secure storage.",
      },
      {
        icon: "integrations",
        title: "Discord & Last.fm",
        body: "Share what’s playing on Discord and scrobble your listening to Last.fm.",
        image: {
          src: "/features/cherry-integrations.webp",
          alt: "Cherry integration settings for Discord status and Last.fm scrobbling",
        },
      },
      {
        icon: "integrations",
        title: "Updates",
        body: "Windows and AppImage builds check GitHub for updates. macOS and Flatpak updates are installed manually.",
      },
    ] satisfies Feature[],

    faq: [
      {
        question: "How do I install Cherry on macOS?",
        answer:
          "Download the Apple Silicon (arm64) or Intel (x64) DMG for your Mac, open it and drag Cherry into Applications. Builds are ad-hoc signed and not notarized, so macOS may ask you to allow Cherry in System Settings → Privacy & Security. Updates are manual: quit Cherry and replace the app in Applications. Your settings and local data are kept; Keychain access or sign-in may need approval again.",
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
          "Technically no. Cherry can play without an account, but I've gated playback behind sign-in for now, so you'll need to sign in to use it.",
      },
      {
        question: "Which platforms are supported?",
        answer:
          "Cherry is available for Windows and Linux (x86_64), and macOS on Apple Silicon (arm64) and Intel (x64). Windows has a setup installer, Linux has Flatpak and AppImage downloads, and macOS has DMG installers.",
      },
      {
        question: "Where is my data stored?",
        answer:
          "Saved sign-ins are encrypted with OS secure storage. Settings, credentials and caches stay in Cherry's local profile, and there is no telemetry. Linux needs a secure keyring; without one, sign-in lasts only for the current session.",
      },
    ] satisfies FAQ[],
  },
}
