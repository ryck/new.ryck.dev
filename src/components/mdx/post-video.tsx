type PostVideoProps = { title: string } & (
  | { youtube: string; vimeo?: never }
  | { vimeo: string; youtube?: never }
)

/** YouTube and Vimeo videos in old posts, using each site's official embed. */
export function PostVideo({ title, youtube, vimeo }: PostVideoProps) {
  const src = youtube
    ? `https://www.youtube-nocookie.com/embed/${youtube}`
    : `https://player.vimeo.com/video/${vimeo}`

  return (
    <span className="mx-auto mt-(--typeset-flow) block aspect-video w-full max-w-2xl overflow-hidden rounded-lg border">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        // Same reasoning as Embed: the players need their own storage, and
        // they're always on another origin.
        // oxlint-disable-next-line react/iframe-missing-sandbox
        sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
        className="size-full"
      />
    </span>
  )
}
