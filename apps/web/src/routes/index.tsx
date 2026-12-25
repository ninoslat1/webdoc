import { EditableText, type EditableTextHandle } from "#/components/EditableText";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "#/components/ui/input";
import type { Step } from "#/types/step";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpenText, FileCheck2, FileCode2, FileText, ImageIcon, LayoutGrid, LibraryBig,  MousePointer, Pencil, Trash2, UsersRound, type LucideIcon, Search, ChevronDown, ArrowRight, FolderOpen, Check, Clock3, MoveRightIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Separator } from "#/components/ui/separator";
import type { LatestDoc } from "#/types/docs";
import { Badge } from "#/components/ui/badge";

export const Route = createFileRoute("/")({ component: WebdocsDashboard });

const collections = [
  { name: 'Getting started', count: '8 docs', icon: BookOpenText },
  { name: 'Product & design', count: '14 docs', icon: LayoutGrid },
  { name: 'Engineering', count: '23 docs', icon: FileCode2 },
  { name: 'Team handbook', count: '6 docs', icon: UsersRound },
]

const activity = [
  { name: 'Maya Chen', action: 'updated Design system foundations', time: '32m', initials: 'MC' },
  { name: 'Jordan Lee', action: 'added a note to API authentication', time: '2h', initials: 'JL' },
  { name: 'Riley Park', action: 'created Project kickoff checklist', time: 'Yesterday', initials: 'RP' },
]

const navigation = [
  { label: 'Home', target: 'overview', icon: LayoutGrid },
  { label: 'Library', target: 'recent-documents', icon: LibraryBig },
  { label: 'Search', target: 'search', icon: Search },
  { label: 'Team', target: 'team-activity', icon: UsersRound },
]

function WebdocsDashboard() {
  const [query, setQuery] = useState('')
  const [activeNavigation, setActiveNavigation] = useState('Home')
  const searchInput = useRef<HTMLInputElement>(null)
  const [docs, setDocs] = useState<LatestDoc[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/docs/latest?limit=8")
      .then((r) => {
        if (r.status === 401) { navigate({ to: "/login" }); return []; }
        return r.json();
      })
      .then(setDocs)
      .catch(() => setDocs([]));
  }, [navigate]);

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return docs

    return docs.filter((document) =>
      [document.title, document.author]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    )
  }, [query, docs])

  function navigateTo(target: string, label: string) {
    setActiveNavigation(label)
    if (target === 'search') {
      searchInput.current?.focus()
      return
    }
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') setQuery('')
  }

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInput.current?.focus()
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <main id="overview" className="min-h-screen bg-background pb-32 text-foreground">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <a href="#overview" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <BookOpenText aria-hidden="true" className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">webdocs</span>
          <span className="hidden h-6 w-px bg-border sm:block" />
          <span className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
            Product team <ChevronDown aria-hidden="true" className="size-3.5" />
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <Badge className="hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex">Sample workspace</Badge>
          <Button aria-label="Workspace profile" className="size-10 rounded-full border border-border bg-card p-0 text-xs font-semibold text-primary shadow-sm hover:bg-muted" variant="outline">
            AM
          </Button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pt-5 sm:px-8 sm:pt-8 lg:px-10">
        <section aria-labelledby="welcome-heading" className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-medium text-primary">WORKSPACE OVERVIEW</p>
            <h1 id="welcome-heading" className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Good morning, Alex.</h1>
            <p className="mt-3 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">A little less searching. A little more knowing where things stand.</p>
          </div>
          <p className="flex items-center gap-2 pb-1 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" />
            Your team&apos;s knowledge, all in one place
          </p>
        </section>

        <section aria-label="Search workspace" className="relative max-w-3xl" id="search">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInput}
            aria-label="Search documents and collections"
            className="h-14 rounded-2xl border-border bg-card pl-12 pr-4 sm:pr-28 text-base shadow-sm placeholder:text-muted-foreground/80 focus-visible:ring-ring/30"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search your workspace"
            value={query}
          />
          <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground sm:inline-flex">⌘ K</kbd>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
          <div className="flex min-w-0 flex-col gap-6">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-base font-semibold">Pick up where you left off</CardTitle>
                  <CardDescription>Your most recently opened document</CardDescription>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BookOpenText aria-hidden="true" className="size-5" />
                </span>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl bg-muted/70 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-sm">
                      <FileText aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">Getting started with Webdocs</p>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">A quick guide to finding your way around the workspace.</p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 aria-hidden="true" className="size-3.5" /> Opened 18 minutes ago</p>
                    </div>
                  </div>
                  <Button className="mt-4 shrink-0 rounded-xl sm:mt-0" onClick={() => navigateTo('recent-documents', 'Library')} size="sm" variant="outline">
                    Continue reading <ArrowRight aria-hidden="true" data-icon="inline-end" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm" id="recent-documents">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-semibold">Recent documents</CardTitle>
                  <CardDescription className="mt-1">The latest updates from across your workspace</CardDescription>
                </div>
                <Badge className="rounded-full">{filteredDocuments.length} items</Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                {filteredDocuments.length > 0 ? filteredDocuments.map((document, index) => {
                  return (
                    <div key={document.title}>
                      {index > 0 && <Separator className="my-1" />}
                      <article className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-muted/60 sm:px-3 hover:cursor-pointer" onClick={() => navigate({to : `/docs/${document.id}`})}>
                        
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold">{document.title}</h3>
                          <p className="mt-1 truncate text-xs text-muted-foreground">Updated At: {document.updatedAt}</p>
                        </div>

                        <MoveRightIcon/>
                      </article>
                    </div>
                  )
                }) : (
                  <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                    <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"><Search aria-hidden="true" className="size-5" /></span>
                    <p className="text-sm font-medium">No matching documents</p>
                    <p className="text-sm text-muted-foreground">Try a title, collection, or teammate name.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <aside className="flex flex-col gap-6">
            <Card className="rounded-2xl shadow-sm" id="collections">
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-semibold">Collections</CardTitle>
                  <CardDescription className="mt-1">Browse by team or topic</CardDescription>
                </div>
                <FolderOpen aria-hidden="true" className="mt-0.5 size-5 text-primary" />
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                {collections.map((collection, index) => {
                  const CollectionIcon = collection.icon
                  return (
                    <div key={collection.name}>
                      {index > 0 && <Separator className="my-1" />}
                      <button className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring" onClick={() => { setQuery(collection.name); searchInput.current?.focus() }} type="button">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary"><CollectionIcon aria-hidden="true" className="size-4" /></span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{collection.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{collection.count}</span>
                      </button>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm" id="team-activity">
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-semibold">Team activity</CardTitle>
                  <CardDescription className="mt-1">A few things that changed</CardDescription>
                </div>
                <UsersRound aria-hidden="true" className="mt-0.5 size-5 text-primary" />
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {activity.map((item) => (
                  <div className="flex items-start gap-3" key={item.name + item.action}>
                    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">{item.initials}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-relaxed"><span className="font-medium">{item.name}</span> {item.action}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{item.time === 'Yesterday' ? item.time : `${item.time} ago`}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              You&apos;re all caught up
            </div>
          </aside>
        </div>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-border/70 py-5 text-xs text-muted-foreground sm:flex-row">
          <span>Webdocs workspace</span>
          <span>Sample content for your team dashboard</span>
        </footer>
      </div>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-1 rounded-full border border-border/80 bg-card/95 p-1.5 shadow-lg shadow-primary/10 backdrop-blur-xl sm:bottom-6 sm:gap-1.5 sm:p-2">
        {navigation.map((item) => {
          const NavigationIcon = item.icon
          const isActive = activeNavigation === item.label
          return (
            <button
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-0 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 sm:text-sm ${isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
              key={item.label}
              onClick={() => navigateTo(item.target, item.label)}
              type="button"
            >
              <NavigationIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </main>
  )
}
