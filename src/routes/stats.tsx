import { createFileRoute } from "@tanstack/react-router"
import { ComingSoon } from "@/components/coming-soon"

export const Route = createFileRoute("/stats")({
  component: () => <ComingSoon title="Stats" />,
})
