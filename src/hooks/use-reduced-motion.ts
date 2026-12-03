"use client"

import { useSyncExternalStore } from "react"
import { getReducedMotion, subscribeToMotion } from "@/lib/motion"

/**
 * True when motion is reduced: by the visitor in the theme menu, or by the
 * OS. False while rendering on the server.
 */
export const useReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeToMotion, getReducedMotion, () => false)
