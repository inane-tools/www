import { useEffect, useState } from "react"
import { GitHubIcon } from "~/components/icons/github-icon"
import { detectPlatform, type Platform } from "~/lib/platform"
import { DropdownMenu } from "radix-ui"
import { FaApple, FaLinux } from "react-icons/fa"
import { WindowsIcon } from "~/components/icons/windows-icon"
import { BiChevronDown, BiDownload, BiRightArrowAlt } from "react-icons/bi"
import { Link } from "react-router"
import { Button } from "~/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion"
import { useRelease } from "~/components/releases"
import { site, type Project } from "~/data/site"
import type { AppId } from "~/lib/releases"

type DownloadItem = { label: string; href: string; external?: boolean }

function DownloadMenu({
  label,
  icon: Icon,
  items,
  recommended = false,
  detected = false,
}: {
  label: string
  icon: typeof FaApple | typeof WindowsIcon
  items: DownloadItem[]
  recommended?: boolean
  detected?: boolean
}) {
  return (
    // Non-modal: a modal menu locks page scrolling by hiding the scrollbar and
    // padding the page, which shifts the layout while it's open.
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <Button
          variant={recommended ? "default" : "secondary"}
          className="download-button"
          title={detected ? `${label} — detected platform` : label}
        >
          <Icon aria-hidden="true" />
          <span className="download-label">{label}</span>
          <BiChevronDown className="download-chevron" aria-hidden="true" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="download-menu"
        >
          {items.map((item) => (
            <DropdownMenu.Item asChild key={item.href}>
              {item.external ? (
                <a href={item.href} target="_blank" rel="noreferrer">
                  {item.label}
                </a>
              ) : (
                <a href={item.href}>{item.label}</a>
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** The desktops each app runs on, for the notes under its downloads. */
const DESKTOPS: Record<AppId, string> = {
  cherry: "Windows, macOS and Linux",
  fuji: "Windows and Linux",
}

export function ProjectDownloads({ project }: { project: AppId }) {
  const { downloads, url } = useRelease(project)
  const [platform, setPlatform] = useState<Platform>("unknown")
  useEffect(() => {
    const browser = navigator as Navigator & {
      userAgentData?: { platform?: string }
    }
    setPlatform(
      detectPlatform({
        userAgent: browser.userAgent,
        platform: browser.platform,
        userAgentPlatform: browser.userAgentData?.platform,
        maxTouchPoints: browser.maxTouchPoints,
      })
    )
  }, [])
  const available = (
    items: (Omit<DownloadItem, "href"> & { href?: string })[]
  ) => items.filter((item): item is DownloadItem => Boolean(item.href))
  // Only some apps are on FlatPark; it leads the Linux options when listed.
  const app = site[project]
  const flatpark = "flatpark" in app ? app.flatpark : undefined
  const options = [
    {
      platform: "windows",
      label: "Windows",
      Icon: WindowsIcon,
      items: available([{ label: "Windows · x64", href: downloads.windows }]),
    },
    {
      platform: "macos",
      label: "macOS",
      Icon: FaApple,
      items: available([
        { label: "Apple Silicon · arm64", href: downloads.macArm64 },
        { label: "Intel · x64", href: downloads.macIntel },
      ]),
    },
    {
      platform: "linux",
      label: "Linux",
      Icon: FaLinux,
      items: available([
        { label: "FlatPark", href: flatpark, external: true },
        { label: "Flatpak bundle · x86_64", href: downloads.flatpak },
        { label: "AppImage · x86_64", href: downloads.appimage },
      ]),
    },
  ]
    .filter((option) => option.items.length > 0)
    .sort(
      (a, b) =>
        Number(b.platform === platform) - Number(a.platform === platform)
    )
  const main = options[0]
  const otherItems = options.slice(1).flatMap((option) =>
    option.items.map((item) => ({
      ...item,
      label:
        option.platform === "windows"
          ? item.label
          : `${option.label} · ${item.label}`,
    }))
  )
  // The main download first, then the other platforms, then the source code.
  return (
    <>
      {main ? (
        main.platform === "windows" ? (
          <Button asChild className="download-button">
            <a
              href={main.items[0].href}
              aria-label={`Download ${site[project].name} for Windows`}
              title={
                platform === "windows"
                  ? "Windows — detected platform"
                  : "Windows"
              }
            >
              <WindowsIcon />
              <span className="download-label">Windows</span>
            </a>
          </Button>
        ) : (
          <DownloadMenu
            label={main.label}
            icon={main.Icon}
            items={main.items}
            recommended
            detected={main.platform === platform}
          />
        )
      ) : (
        <a href={url}>View downloads on GitHub</a>
      )}
      {otherItems.length > 0 && (
        <DownloadMenu label="Other" icon={BiDownload} items={otherItems} />
      )}
      <a
        className="project-icon-link"
        href={site[project].repo}
        target="_blank"
        rel="noreferrer"
        aria-label={`${site[project].name} source code on GitHub`}
        title="Source code on GitHub"
      >
        <GitHubIcon className="size-5" />
      </a>
      {platform === "mobile" ? (
        <span className="download-note">For {DESKTOPS[project]} desktops.</span>
      ) : platform === "macos" || platform === "linux" ? (
        // Only when this platform has no download of its own.
        !options.some((option) => option.platform === platform) && (
          <span className="download-note">
            {site[project].name} is available for {DESKTOPS[project]}.
          </span>
        )
      ) : null}
    </>
  )
}

/** "Learn more" from a home view to the app's own page. */
export function ProjectLearnMore({ project }: { project: Project }) {
  return (
    <Link
      className="project-learn-more"
      to={`/${project}`}
      aria-label={`Learn more about ${site[project].name}`}
    >
      Learn more
      <BiRightArrowAlt aria-hidden="true" />
    </Link>
  )
}

export function ProjectFAQ({
  project,
  heading: Heading = "h3",
}: {
  project: Project
  heading?: "h2" | "h3"
}) {
  const data = site[project]
  return (
    <section className="faq" aria-labelledby={`${project}-faq`}>
      <div className="faq-intro">
        <Heading id={`${project}-faq`}>Frequently asked</Heading>
        <p>
          Something missing?{" "}
          <a href={`${data.repo}/issues`} target="_blank" rel="noreferrer">
            Ask on GitHub
          </a>
          .
        </p>
      </div>
      <Accordion type="single" collapsible className="faq-list">
        {data.faq.map((item, index) => (
          <AccordionItem
            key={item.question}
            value={`${project}-${index}`}
            className="faq-item"
          >
            <AccordionTrigger className="faq-question">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="faq-answer">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
