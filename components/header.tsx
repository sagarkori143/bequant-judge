"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"

export function Header() {
  const pathname = usePathname()

  const isHome = pathname === "/"
  const isProblems = pathname === "/problems"
  const isArena = pathname.startsWith("/arena")

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-black/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="text-2xl font-bold text-black dark:text-white group-hover:opacity-80 transition-opacity">
            be.quant <span className="text-orange-600">Judge</span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className={`text-sm font-semibold transition-colors ${
              isHome ? "text-orange-600" : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
            }`}
          >
            Home
          </Link>
          <Link
            href="/problems"
            className={`text-sm font-semibold transition-colors ${
              isProblems ? "text-orange-600" : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
            }`}
          >
            Problems
          </Link>
          <a
            href="#"
            className="text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
          >
            Leaderboard
          </a>
          <a
            href="#"
            className="text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
          >
            Discuss
          </a>
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="hidden sm:inline-flex border-gray-300 dark:border-gray-700 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-900 bg-transparent"
          >
            Sign In
          </Button>
          <a
            href={process.env.NEXT_PUBLIC_BEQUANT_URL || "https://bequant.dev/"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block"
          >
            <Button className="bg-orange-600 hover:bg-orange-700 text-white font-semibold flex items-center gap-2 group">
              Visit BeQuant
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
              >
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </Button>
          </a>
        </div>
      </div>
    </header>
  )
}
