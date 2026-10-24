import { createContext, useContext, useEffect, useState } from "react"
import { site } from "~/data/site"
import { loadRelease, type AppId, type Release } from "~/lib/releases"

const fallback = Object.fromEntries(
  (["cherry", "board"] as const).map((project) => [
    project,
    {
      version: site[project].version,
      codename: site[project].codename,
      label: `${site[project].version} ${site[project].codename}`,
      url: site[project].releases,
      downloads: site[project].downloads,
    },
  ])
) as Record<AppId, Release>
const ReleaseContext = createContext(fallback)
const pending = new Map<AppId, Promise<Release>>()

export function ReleaseProvider({ children }: { children: React.ReactNode }) {
  const [releases, setReleases] = useState(fallback)
  useEffect(() => {
    let active = true
    for (const project of ["cherry", "board"] as const) {
      if (!pending.has(project))
        pending.set(project, loadRelease(project, fallback[project]))
      pending.get(project)!.then((release) => {
        if (active)
          setReleases((current) => ({ ...current, [project]: release }))
      })
    }
    return () => {
      active = false
    }
  }, [])
  return (
    <ReleaseContext.Provider value={releases}>
      {children}
    </ReleaseContext.Provider>
  )
}
export function useRelease(project: AppId) {
  return useContext(ReleaseContext)[project]
}
