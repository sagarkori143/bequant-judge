"use client"

import { useEffect, Suspense } from "react"
import { usePathname, useSearchParams } from "next/navigation"

function TopLoadingBarInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Create loading bar element
    const loadingBar = document.createElement("div")
    loadingBar.className = "loading-bar"
    loadingBar.id = "top-loading-bar"
    document.body.appendChild(loadingBar)

    // Start the loading animation
    setTimeout(() => {
      const bar = document.getElementById("top-loading-bar")
      if (bar) {
        bar.classList.add("progress")
        setTimeout(() => {
          bar.style.transform = "scaleX(0.3)"
        }, 50)
      }
    }, 0)

    // Complete the loading after a short delay
    setTimeout(() => {
      const bar = document.getElementById("top-loading-bar")
      if (bar) {
        bar.style.transform = "scaleX(1)"
        bar.classList.add("complete")
        setTimeout(() => {
          if (bar && bar.parentNode) {
            bar.parentNode.removeChild(bar)
          }
        }, 300)
      }
    }, 500)

    // Cleanup
    return () => {
      const bar = document.getElementById("top-loading-bar")
      if (bar && bar.parentNode) {
        bar.parentNode.removeChild(bar)
      }
    }
  }, [pathname, searchParams])

  return null
}

export function TopLoadingBar() {
  return (
    <Suspense fallback={null}>
      <TopLoadingBarInner />
    </Suspense>
  )
}


