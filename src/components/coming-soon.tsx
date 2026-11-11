import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@/components/ui/button"

// Placeholder for pages that aren't built yet
export function ComingSoon({ title }: { title: string }) {
  return (
    <main className="mx-auto flex max-w-page flex-col items-start gap-4 px-6 pt-18 pb-24">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="text-base text-muted-foreground">
        This page is on its way.
      </p>
      <Link
        to="/"
        className={buttonVariants({ variant: "outline", size: "lg" })}
      >
        Back home
      </Link>
    </main>
  )
}
