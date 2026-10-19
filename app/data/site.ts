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
    "inane is a one-person software outfit. Every project is built with DeepSeek and exists to fill a particular need.",

  url: "https://inane.tools",
  ogImage: "/og-inane.jpg",

  maker: {
    name: "inane",
    href: "https://github.com/inane-tools",
    x: "https://x.com/inanetools",
  },

  nav: [
    { label: "Cherry", href: "#cherry" },
    { label: "Board", href: "#board" },
    { label: "About", href: "#about" },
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
          "Use the Windows download button to get the NSIS setup installer from GitHub Releases. Board 1.0 is available for Windows.",
      },
    ] satisfies FAQ[],
  },

  cherry: {
    name: "Cherry",
    description:
      "A YouTube Music desktop client for Windows and Linux. Your music, my way.",

    about: [
      "Cherry is a YouTube Music desktop client, it features a completely custom frontend that speaks directly to YouTube Music's internal Innertube API, Cherry uses the same endpoints that the official YouTube Music Web app does.",
      "Cherry 2.0 uses Electron + Chromium, Svelte 5, TypeScript and Tailwind v4, bringing the same renderer to Windows and Linux.",
    ],
    version: "v2.0.0",
    disclaimer:
      "Cherry is an unofficial client and is not affiliated with, endorsed by, or associated with YouTube, Google or YouTube Music. All trademarks and content belong to their respective owners. To use Cherry, you need your own YouTube account. You are responsible for how you use it and for any consequences, including any effect on your account. The software is provided as is, without warranty of any kind.",

    repo: "https://github.com/inane-tools/cherry",
    releases: "https://github.com/inane-tools/cherry/releases/latest",
    downloads: {
      windows:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.0/Cherry-Setup-2.0.0-x64.exe",
      flatpak:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.0/Cherry-2.0.0-x86_64.flatpak",
      appimage:
        "https://github.com/inane-tools/cherry/releases/download/v2.0.0/Cherry-2.0.0-x86_64.AppImage",
    },

    features: [
      {
        icon: "custom",
        title: "Fully custom UI",
        body: "Not a wrapper on the YouTube Music web app - a fully custom interface built for simplicity and good looks.",
      },
      {
        icon: "sidebar",
        title: "A customizable sidebar",
        body: "Organise playlists in folders with artwork grids, and pin playlists, albums, artists and songs. Pins and their order stay separate for each YouTube channel. Resize the sidebar or use compact icons; smaller windows use a drawer.",
      },
      {
        icon: "player",
        title: "Full-screen player",
        body: "Art, Queue and Lyrics tabs over your artwork, with the selected tab remembered when collapsed. Go fullscreen with songs or videos. Lyrics use LRCLIB first and YouTube Music as a fallback.",
      },
      {
        icon: "signin",
        title: "In-app sign in",
        body: "Sign in through music.youtube.com, with saved credentials encrypted using OS secure storage, never localStorage. Switch between brand accounts in Settings; Linux needs an unlocked secure keyring to keep sign-ins across restarts.",
      },
      {
        icon: "library",
        title: "Edit your library",
        body: "Create playlists with a description and cover image, edit them, add or remove individual songs, and choose a default save playlist. Save other playlists or delete your own with an explicit confirmation.",
      },
      {
        icon: "queue",
        title: "Queue control",
        body: "Jump to any track, drag to reorder, remove tracks, or clear the queue. Keep it open in a right sidebar when there is room; smaller windows use the player queue button.",
      },
      {
        icon: "link",
        title: "Paste a link",
        body: "Paste a YouTube or YouTube Music URL to preview it. Search everything or filter songs, artists, albums and playlists with buttons or @songs, @artists, @albums and @playlists.",
      },
      {
        icon: "media",
        title: "OS media integration",
        body: "OS media controls, hardware media keys, tray playback controls and pinned playlists. Windows taskbar shortcuts show pinned and recent playlists with artwork.",
      },
      {
        icon: "themes",
        title: "Light & dark themes",
        body: "Follow the system or choose light or dark. Album-art or custom accents, tinted surfaces and subtle gradients transition smoothly. Startup restores your last palette before fading in the content.",
      },
      {
        icon: "keyboard",
        title: "Keyboard shortcuts",
        body: "Space to play/pause, arrows to seek, Ctrl+arrows to skip and change volume, S/R for shuffle/repeat, Ctrl+F to search (full list in Settings).",
      },
      {
        icon: "sleep",
        title: "Sleep timer",
        body: "Stop after 5 minutes to 1.5 hours with a gentle fade, or at the end of the current track.",
      },
      {
        icon: "integrations",
        title: "Integrations",
        body: "Show what you're playing as a Discord activity, and scrobble songs to Last.fm.",
      },
      {
        icon: "media",
        title: "Music videos & mixes",
        body: "Play music videos in the expanded player, with adaptive HD up to 1080p, remembered quality and optional black letterboxing. Collapse without interrupting playback, or start a mix from a song.",
      },
      {
        icon: "integrations",
        title: "GitHub updates",
        body: "Windows and AppImage installations check GitHub for updates, with checksum-verified downloads and an explicit install-and-restart action. Flatpak users install the latest bundle manually.",
      },
    ] satisfies Feature[],

    faq: [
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
          "Cherry is available for Windows and Linux (x86_64). Windows has a setup installer, and Linux has Flatpak and AppImage downloads. macOS is on the backburner for now.",
      },
      {
        question: "Where is my data stored?",
        answer:
          "Saved sign-ins are encrypted with OS secure storage. Settings, credentials and caches stay in Cherry's local profile, and there is no telemetry. Linux needs a secure keyring; without one, sign-in lasts only for the current session.",
      },
    ] satisfies FAQ[],
  },
}
