import { useEffect, useState } from "react"
import { GitHubIcon } from "~/components/icons/github-icon"
import { detectPlatform, type Platform } from "~/lib/platform"
import { DropdownMenu } from "radix-ui"
import { FaApple, FaLinux, FaWindows } from "react-icons/fa"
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
import { site } from "~/data/site"

type Project = "cherry" | "board"

function DownloadMenu({
  label,
  icon: Icon,
  items,
  recommended = false,
  detected = false,
}: {
  label: string
  icon: typeof FaApple
  items: { label: string; href: string }[]
  recommended?: boolean
  detected?: boolean
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button
          variant={recommended ? "default" : "secondary"}
          className="download-button"
          title={detected ? `${label} — detected platform` : label}
        >
          <Icon aria-hidden="true" />
          {label}
          <BiChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="download-menu"
        >
          {items.map((item) => (
            <DropdownMenu.Item asChild key={item.href}>
              <a href={item.href}>{item.label}</a>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function ProjectDownloads({ project }: { project: Project }) {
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
  const available = (items: { label: string; href?: string }[]) =>
    items.filter((item): item is { label: string; href: string } =>
      Boolean(item.href)
    )
  const options = [
    {
      platform: "windows",
      label: "Windows",
      Icon: FaWindows,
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
        { label: "Flatpak · x86_64", href: downloads.flatpak },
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
              <FaWindows aria-hidden="true" />
              Windows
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
        <DownloadMenu
          label="Other platforms"
          icon={BiDownload}
          items={otherItems}
        />
      )}

      {platform === "mobile" ? (
        <span className="download-note">
          {project === "board"
            ? "For Windows desktops."
            : "For Windows, macOS and Linux desktops."}
        </span>
      ) : project === "board" &&
        (platform === "macos" || platform === "linux") ? (
        <span className="download-note">Board is available for Windows.</span>
      ) : null}
    </>
  )
}

export function ProjectHeadingActions({
  project,
  explore = true,
}: {
  project: Project
  explore?: boolean
}) {
  return (
    <div className="project-heading-actions">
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
      {explore && (
        <Link
          className="project-icon-link"
          to={`/${project}`}
          aria-label={`Explore ${site[project].name}`}
          title={`Explore ${site[project].name}`}
        >
          <BiRightArrowAlt className="size-5" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

export function ProjectFeatures({
  project,
  heading: Heading = "h3",
  hideHeading = false,
}: {
  project: Project
  heading?: "h2" | "h3"
  hideHeading?: boolean
}) {
  const data = site[project]
  return (
    <section aria-labelledby={`${project}-features`}>
      <Heading
        id={`${project}-features`}
        className={hideHeading ? "sr-only" : "text-lg"}
      >
        Features
      </Heading>
      <dl
        className={
          hideHeading ? "divide-y divide-border" : "mt-3 divide-y divide-border"
        }
      >
        {data.features.map((feature) => (
          <div
            key={feature.title}
            className="grid gap-1 py-3 sm:grid-cols-[160px_1fr] sm:gap-5"
          >
            <dt className="text-sm font-medium">{feature.title}</dt>
            <dd className="text-sm leading-relaxed text-muted-foreground">
              {feature.body}
            </dd>
          </div>
        ))}
      </dl>
    </section>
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
    <section aria-labelledby={`${project}-faq`}>
      <Heading id={`${project}-faq`} className="text-lg">
        What, why, who?
      </Heading>
      <Accordion type="single" collapsible className="mt-2">
        {data.faq.map((item, index) => (
          <AccordionItem key={item.question} value={`${project}-${index}`}>
            <AccordionTrigger className="min-h-11 py-3 text-left text-sm">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
