import {
  IconBrandBluesky,
  IconBrandLinkedin,
  IconBrandX,
} from "@tabler/icons-react"
import { EllipsisIcon, LinkIcon, ShareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/toast"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/**
 * A menu for sharing a page: copy its link, post it to Bluesky, X or
 * LinkedIn, or hand it to the system's share sheet where there is one.
 * Based on https://chanhdai.com/components/share-menu
 */
export function ShareMenu({
  title,
  url,
}: {
  title: string
  /** The page's full address, with the origin */
  url: string
}) {
  const encode = encodeURIComponent

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Button variant="outline" size="icon-sm" aria-label="Share" />
              }
            />
          }
        >
          <ShareIcon />
        </TooltipTrigger>
        <TooltipContent>Share</TooltipContent>
      </Tooltip>

      <DropdownMenuContent
        className="w-fit"
        align="end"
        collisionPadding={16}
        finalFocus={false}
      >
        <DropdownMenuItem
          onClick={() =>
            navigator.clipboard
              .writeText(url)
              .then(() => toast.add({ type: "success", title: "Link copied" }))
              .catch(() =>
                toast.add({ type: "error", title: "Couldn't copy the link" })
              )
          }
        >
          <LinkIcon />
          Copy link
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a
              href={`https://bsky.app/intent/compose?text=${encode(`${title} ${url}`)}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <IconBrandBluesky />
          Share on Bluesky
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a
              href={`https://x.com/intent/tweet?text=${encode(title)}&url=${encode(url)}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <IconBrandX />
          Share on X
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a
              href={`https://www.linkedin.com/sharing/share-offsite?url=${encode(url)}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <IconBrandLinkedin />
          Share on LinkedIn
        </DropdownMenuItem>
        {/* The menu only renders in the browser, once opened */}
        {"share" in navigator && (
          <DropdownMenuItem
            closeOnClick={false}
            // Dismissing the share sheet rejects, which needs no message
            onClick={() => navigator.share({ title, url }).catch(() => {})}
          >
            <EllipsisIcon />
            Other app
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
