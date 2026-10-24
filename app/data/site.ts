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
}

export type Project = {
  id: string
  name: string
  tagline: string
  description: string
  icon: string
  repo: string
  href: string
}

export const site = {
  name: "inane",
  domain: "inane.tools",
  description:
    "inane makes Cherry, a YouTube Music desktop client for Windows, macOS and Linux, and Board, a Windows app for freeform boards and journals.",

  url: "https://inane.tools",
  ogImage: "/og-inane.jpg",

  maker: {
    name: "inane",
    href: "https://github.com/inane-tools",
    x: "https://x.com/inanetools",
    bluesky: "https://bsky.app/profile/inane.tools",
  },

  nav: [
    { label: "Cherry", href: "#cherry" },
    { label: "Board", href: "#board" },
  ] satisfies { label: string; href: string }[],

  about: {
    body: "inane tools built to fit a specific need, want or just from frustration with other tools - inane tools built by ai, with instructions from a person - inane.tools",
  },

  projects: [
    {
      id: "cherry",
      name: "Cherry",
      tagline: "Your music, my way",
      description:
        "A simple YouTube Music desktop app with a nice user experience, less features, but nicer for actual listening.",
      icon: "/icons/cherry.webp",
      repo: "https://github.com/inane-tools/cherry",
      href: "#cherry",
    },
  ] satisfies Project[],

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
      "A Windows app for freeform boards and journals. Collect your ideas, files and inspiration in one place.",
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
          "inane.tools, with AI assistance from DeepSeek on the initial app and Codex on development, fixes and interface refinements.",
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
      "A YouTube Music desktop client for Windows, macOS and Linux. Your music, my way.",

    about: [
      "Cherry is a YouTube Music desktop client, it features a completely custom frontend that speaks directly to YouTube Music's internal Innertube API, Cherry uses the same endpoints that the official YouTube Music Web app does.",
      "Cherry 2.0 uses Electron + Chromium, Svelte 5, TypeScript and Tailwind v4, bringing the same renderer to Windows, macOS and Linux.",
    ],
    version: "v2.0.2",
    codename: "Furano",
    disclaimer:
      "Cherry is an unofficial client and is not affiliated with, endorsed by, or associated with YouTube, Google or YouTube Music. All trademarks and content belong to their respective owners. To use Cherry, you need your own YouTube account. You are responsible for how you use it and for any consequences, including any effect on your account. The software is provided as is, without warranty of any kind.",

    repo: "https://github.com/inane-tools/cherry",
    releases: "https://github.com/inane-tools/cherry/releases/latest",
    downloads: {
      macArm64:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.2/Cherry-2.0.2-mac-arm64.dmg",
      macIntel:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.2/Cherry-2.0.2-mac-x64.dmg",
      windows:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.2/Cherry-Setup-2.0.2-x64.exe",
      flatpak:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.2/Cherry-2.0.2-x86_64.flatpak",
      appimage:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.2/Cherry-2.0.2-x86_64.AppImage",
    },

    features: [
      {
        icon: "sidebar",
        title: "Your library",
        body: "Organise playlists in folders, pin your favourites, and create or edit playlists with custom covers.",
      },
      {
        icon: "player",
        title: "Player & lyrics",
        body: "Go fullscreen with artwork, lyrics or music videos up to 1080p. Start a mix from any song.",
      },
      {
        icon: "queue",
        title: "Search & queue",
        body: "Search the catalogue or paste a YouTube link. Drag tracks to reorder your queue and remove what you don’t want.",
      },
      {
        icon: "themes",
        title: "Light & dark themes",
        body: "Follow your system theme or choose your own, with artwork colours, custom accents and tinted surfaces.",
      },
      {
        icon: "media",
        title: "Desktop controls",
        body: "Use media keys, keyboard shortcuts and tray controls. Set a sleep timer for when you want playback to stop.",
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
          "Keep the old Cherry installed until migration is finished. Close it, install 2.0, accept the welcome-screen disclaimer and choose Migrate from 1.x. Check your imported settings, pins, folders and sign-ins, then uninstall the old Cherry if you want. Tauri 1.x cannot automatically update to 2.0.",
      },
      {
        question: "Why does Cherry exist?",
        answer:
          "Cherry was made because I think that the current YouTube Music player app is offensively bad. The catalogue of songs on YouTube is unparalleled but the app is so bad that I personally do not want to use it purely for that reason.",
      },
      {
        question: "Who built Cherry?",
        answer:
          "Cherry was built with DeepSeek and Codex, working from my ideas and feedback. The icon is my own work in Figma.",
      },
      {
        question: "Is Cherry affiliated with YouTube or Google?",
        answer:
          "No. It's an unofficial client and isn't endorsed by or affiliated with YouTube or Google.",
      },
      {
        question: "Is Cherry free?",
        answer:
          "Yes. It's a personal project. Grab it from GitHub and use it however you like.",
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
