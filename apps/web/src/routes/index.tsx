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
} from "@/components/ui/card";
import { Input } from "#/components/ui/input";
import type { Step } from "#/types/step";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpenText,
  FileCheck2,
  FileCode2,
  FileText,
  ImageIcon,
  LayoutGrid,
  LibraryBig,
  MousePointer,
  Pencil,
  Trash2,
  UsersRound,
  type LucideIcon,
  Search,
  ChevronDown,
  ArrowRight,
  FolderOpen,
  Check,
  Clock3,
  MoveRightIcon,
  AlertCircle,
  Trash,
  PlusIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Separator } from "#/components/ui/separator";
import type { LatestDoc } from "#/types/docs";
import { Badge } from "#/components/ui/badge";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteDoc, fetchLatestDocs } from "#/lib/api/docs";
import { useUser } from "#/lib/api/auth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { env } from "#/env";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog";

export const Route = createFileRoute("/")({ component: WebdocsDashboard });

const EMPTY: LatestDoc[] = [];
const collections = [
  { name: "Getting started", count: "8 docs", icon: BookOpenText },
  { name: "Product & design", count: "14 docs", icon: LayoutGrid },
  { name: "Engineering", count: "23 docs", icon: FileCode2 },
  { name: "Team handbook", count: "6 docs", icon: UsersRound },
];

const activity = [
  { name: "Maya Chen", action: "updated Design system foundations", time: "32m", initials: "MC" },
  { name: "Jordan Lee", action: "added a note to API authentication", time: "2h", initials: "JL" },
  {
    name: "Riley Park",
    action: "created Project kickoff checklist",
    time: "Yesterday",
    initials: "RP",
  },
];

const navigation = [
  { label: "Home", target: "overview", icon: LayoutGrid },
  { label: "Library", target: "recent-documents", icon: LibraryBig },
  { label: "Search", target: "search", icon: Search },
  { label: "Team", target: "team-activity", icon: UsersRound },
];

function WebdocsDashboard() {
  const [query, setQuery] = useState("");
  const [activeNavigation, setActiveNavigation] = useState("Home");
  const searchInput = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [toDelete, setToDelete] = useState<LatestDoc | null>(null);

  const { data, error, isPending, refetch, isRefetching } = useQuery({
    queryKey: ["docs", "latest", 8],
    queryFn: () => fetchLatestDocs(8),
    refetchOnWindowFocus: false,
    retry: false,
  });
  const docs = data ?? EMPTY;

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => useUser(),
    refetchOnWindowFocus: false,
    retry: false,
  });

  const remove = useMutation({
    mutationFn: deleteDoc,
    onSuccess: () => {
      setToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["docs"] });
    },
  });

  useEffect(() => {
    if (error?.message === "unauthorized") navigate({ to: "/login" });
  }, [error, navigate]);

  const canDelete = (doc: LatestDoc) =>
    doc.author === user?.username || user?.username === import.meta.env.VITE_ADMIN_USERNAME;

  function renderDocs() {
    if (isPending || error?.message === "unauthorized") {
      return (
        <div className="flex flex-col gap-3 py-2" aria-busy="true" aria-label="Loading documents">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div role="alert" className="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle aria-hidden="true" className="size-5" />
          </span>
          <p className="text-sm font-medium">Could not load documents</p>
          <Button size="sm" variant="outline" onClick={() => refetch()} disabled={isRefetching}>
            {isRefetching ? "Trying…" : "Try again"}
          </Button>
        </div>
      );
    }

    if (filteredDocuments.length === 0) {
      const searching = query.trim().length > 0;
      return (
        <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Search aria-hidden="true" className="size-5" />
          </span>
          <p className="text-sm font-medium">
            {searching ? "No matching documents" : "No documents yet"}
          </p>
          <p className="text-sm text-muted-foreground">
            {searching
              ? "Try a different title or author."
              : "Create a doc, then record steps with the extension."}
          </p>
        </div>
      );
    }

    return filteredDocuments.map((doc, index) => (
      <div key={doc.id}>
        {index > 0 && <Separator className="my-1" />}
        <div className="min-w-0 flex-1 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-5">
              <h3 className="truncate text-sm font-semibold text-slate-900">{doc.title}</h3>
              {doc.topics.map((t) => (
                <Badge key={t.id} variant="secondary" className="rounded-full">
                  {t.name}
                </Badge>
              ))}
            </div>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {doc.author} · Updated {new Date(doc.updatedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/docs/$uid"
              params={{ uid: doc.id }}
              className="gap-3 rounded-xl px-2 py-3 sm:px-3 cursor-pointer text-green-600 hover:text-green-600 hover:bg-green-300/10 focus-visible:bg-green-300/50"
            >
              <MoveRightIcon aria-hidden="true" className="size-4 shrink-0" />
            </Link>
            {canDelete(doc) && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${doc.title}`}
                onClick={() => setToDelete(doc)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 focus-visible:outline-destructive/50 cursor-pointer"
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    ));
  }

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return docs;

    return docs.filter((document) =>
      [document.title, document.author].join(" ").toLowerCase().includes(normalizedQuery),
    );
  }, [query, docs]);

  function navigateTo(target: string, label: string) {
    setActiveNavigation(label);
    if (target === "search") {
      searchInput.current?.focus();
      return;
    }
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") setQuery("");
  }

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const words = user?.username.split(" ") || [];
  const initials = words.map((word: string) => word[0]);

  return (
    <main id="overview" className="min-h-screen bg-background pb-32 text-foreground">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <a
          href="#overview"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="text-lg font-semibold tracking-tight">Webdocs</span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <p className="text-balance font-semibold tracking-tight">
            Good morning, {user?.username || "there"}.
          </p>
          <Button
            aria-label="Workspace profile"
            className="size-10 rounded-full border border-border bg-card p-0 text-xs font-semibold text-primary shadow-sm hover:bg-muted"
            variant="outline"
          >
            {initials.toString().toUpperCase()}
          </Button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pt-5 sm:px-8 sm:pt-8 lg:px-10">
        <section
          aria-labelledby="welcome-heading"
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-medium text-primary">Overview</p>
            <p className="mt-3 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
              A little less searching. A little more knowing where things stand.
            </p>
          </div>
        </section>

        <section aria-label="Search workspace" id="search" className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchInput}
              aria-label="Search documents and collections"
              className="h-14 rounded-2xl border-border bg-card pl-12 pr-4 sm:pr-28 text-base shadow-sm"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search your workspace"
              value={query}
            />
            <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground sm:inline-flex">
              ⌘ K
            </kbd>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button asChild className="h-14 shrink-0 rounded-2xl px-5">
                <Link to="/draft">
                  <PlusIcon />
                  Add Docs
                </Link>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Are you absolutely sure?</DialogTitle>
                <DialogDescription>
                  This action cannot be undone. This will permanently delete your account and remove
                  your data from our servers.
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
          <div className="flex min-w-0 flex-col gap-6">
            <Card className="rounded-2xl shadow-sm" id="recent-documents">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-semibold">Recent documents</CardTitle>
                  <CardDescription className="mt-1">
                    The latest updates from across your workspace
                  </CardDescription>
                </div>
                <Badge className="rounded-full">{filteredDocuments.length} items</Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-1">{renderDocs()}</CardContent>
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
                  const CollectionIcon = collection.icon;
                  return (
                    <div key={collection.name}>
                      {index > 0 && <Separator className="my-1" />}
                      <button
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                        onClick={() => {
                          setQuery(collection.name);
                          searchInput.current?.focus();
                        }}
                        type="button"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                          <CollectionIcon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">
                          {collection.name}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {collection.count}
                        </span>
                      </button>
                    </div>
                  );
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
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary"
                    >
                      {item.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-relaxed">
                        <span className="font-medium">{item.name}</span> {item.action}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.time === "Yesterday" ? item.time : `${item.time} ago`}
                      </p>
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

      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-1 rounded-full border border-border/80 bg-card/95 p-1.5 shadow-lg shadow-primary/10 backdrop-blur-xl sm:bottom-6 sm:gap-1.5 sm:p-2"
      >
        {navigation.map((item) => {
          const NavigationIcon = item.icon;
          const isActive = activeNavigation === item.label;
          return (
            <button
              aria-current={isActive ? "page" : undefined}
              className={`flex min-w-0 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 sm:text-sm ${isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              key={item.label}
              onClick={() => navigateTo(item.target, item.label)}
              type="button"
            >
              <NavigationIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{toDelete?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The doc and all its screenshots will be removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {remove.isError && (
            <p role="alert" className="text-sm text-destructive">
              Delete failed. Try again.
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              variant="destructive"
              className="cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                if (toDelete) remove.mutate(toDelete.id);
              }}
            >
              {remove.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
