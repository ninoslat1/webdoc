import { Button } from "#/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpenText, FileText, ArrowRight, ShieldCheck, LockKeyhole, EyeOff, Eye, LoaderCircle } from "lucide-react";
import { useState, type SubmitEvent } from "react";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const router = useNavigate()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const form = new FormData(event.currentTarget)

    try {
      const response = await fetch('/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: form.get('username'),
          password: form.get('password'),
        }),
      })

      if (response.ok) {
        router({to: '/'})
      } else {
        setError('That username and password combination wasn’t recognized. Try again.')
      }
    } catch {
      setError('We couldn’t reach Webdocs. Check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-primary px-12 py-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:px-20">
        <a href="#main-content" className="relative flex w-fit items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/10 ring-1 ring-primary-foreground/20">
            <BookOpenText aria-hidden="true" className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">webdocs</span>
        </a>

        <div className="relative max-w-xl py-12">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-3 py-1.5 text-xs font-medium tracking-wide text-primary-foreground/80">
            <span className="size-1.5 rounded-full bg-primary-foreground/80" />
            YOUR KNOWLEDGE, IN ONE PLACE
          </p>
          <h1 className="max-w-lg text-balance text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Good work starts with a little clarity.
          </h1>
          <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-primary-foreground/70">
            Sign in to find the docs, decisions, and details your team needs to move forward.
          </p>

          <div className="mt-12 max-w-md rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-5 shadow-2xl shadow-black/10 backdrop-blur-sm">
            <div className="flex items-center justify-between border-b border-primary-foreground/10 pb-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText aria-hidden="true" className="size-4 text-primary-foreground/70" />
                Your workspace
              </div>
              <span className="rounded-full bg-primary-foreground/10 px-2.5 py-1 text-xs text-primary-foreground/70">Updated today</span>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3 rounded-xl bg-primary-foreground/[0.07] p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10"><FileText aria-hidden="true" className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">Getting started</p>
                  <p className="mt-0.5 text-xs text-primary-foreground/60">Guides · 8 documents</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-4 text-primary-foreground/50" />
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-primary-foreground/[0.07] p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10"><ShieldCheck aria-hidden="true" className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">Team handbook</p>
                  <p className="mt-0.5 text-xs text-primary-foreground/60">Company · 12 documents</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-4 text-primary-foreground/50" />
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-primary-foreground/50">A calmer place for the things your team knows.</p>
      </section>

      <section id="main-content" className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-12 xl:px-20">
        <header className="flex items-center justify-between lg:justify-end">
          <a href="#main-content" className="flex items-center gap-2.5 rounded-md text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><BookOpenText aria-hidden="true" className="size-5" /></span>
            <span className="font-semibold tracking-tight">webdocs</span>
          </a>
          <p className="text-sm text-muted-foreground">Workspace sign-in</p>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm">
                <LockKeyhole aria-hidden="true" className="size-5" />
              </div>
              <p className="text-sm font-medium text-primary">WELCOME BACK</p>
              <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-foreground">Sign in to Webdocs</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Use your account username and password to continue.</p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground" htmlFor="username">Username</label>
                <input
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="h-12 w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15"
                  id="username"
                  name="username"
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-sm font-medium text-foreground" htmlFor="password">Password</label>
                  <span className="text-xs text-muted-foreground">Forgot your password? Contact your administrator.</span>
                </div>
                <div className="relative">
                  <input
                    autoComplete="current-password"
                    className="h-12 w-full rounded-xl border border-input bg-card px-4 pr-12 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15"
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    required
                    type={showPassword ? 'text' : 'password'}
                  />
                  <button
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
                    onClick={() => setShowPassword((visible) => !visible)}
                    type="button"
                  >
                    {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                  </button>
                </div>
              </div>

              {error && <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm leading-relaxed text-destructive" role="alert">{error}</p>}

              <Button className="mt-1 h-12 w-full rounded-xl text-sm font-semibold shadow-sm" disabled={isSubmitting} size="lg" type="submit">
                {isSubmitting ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Signing in…</> : <>Sign in <ArrowRight aria-hidden="true" className="size-4" data-icon="inline-end" /></>}
              </Button>
            </form>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4">
              <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">Your workspace is private. Sign in with the credentials provided by your Webdocs administrator.</p>
            </div>
          </div>
        </div>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} Webdocs</span>
          <span className="inline-flex items-center gap-1.5"><LockKeyhole aria-hidden="true" className="size-3.5" /> Secure workspace access</span>
        </footer>
      </section>
    </main>
  )
}
