import { Link, useRouter } from "@tanstack/react-router"
import type { ErrorComponentProps } from "@tanstack/react-router"
import { HouseIcon, RotateCcwIcon } from "lucide-react"
import { ErrorHeading } from "@/components/error-heading"
import { Button } from "@/components/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

/** The 500 page, shown when a page throws while loading or rendering. */
export function ServerError({ error }: ErrorComponentProps) {
  const router = useRouter()
  // The stack points into the bundled browser code, never the server's files
  const details =
    error instanceof Error
      ? (error.stack ?? `${error.name}: ${error.message}`)
      : String(error)

  return (
    <main className="mx-auto flex max-w-page flex-col items-center px-6 pb-24">
      <ErrorHeading code={500} title="Something went wrong" />

      <div className="flex flex-wrap justify-center gap-3">
        {/* Loads the page's data again, which clears the error if it was a blip */}
        <Button size="lg" onClick={() => router.invalidate()}>
          <RotateCcwIcon data-icon="inline-start" />
          Try again
        </Button>
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link to="/" />}
        >
          <HouseIcon data-icon="inline-start" />
          Back home
        </Button>
      </div>

      {/* What went wrong, to copy into a bug report; /boom shows it on purpose */}
      <CodeBlock className="mt-10 w-full">
        <CodeBlockHeader>
          <CodeBlockTitle className="font-mono">error</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={details} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap lineNumbers>
          {details}
        </CodeBlockContent>
      </CodeBlock>
    </main>
  )
}
