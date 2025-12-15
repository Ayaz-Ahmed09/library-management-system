"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, Menu, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useState, useEffect } from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"

export function Header() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)
  }, [])

  const isActive = (path: string) => {
    return pathname === path ? "bg-indigo-500/30 text-indigo-600 dark:text-indigo-400 backdrop-blur-2xl rounded-full px-4 py-2" : "hover:text-primary transition-colors"
  }

  return (
    <header className="sticky top-3 left-0 self-center justify-center z-50 w-[900px] h-10 p-8 rounded-2xl gap-4 flex items-center bg-fuchsia-100/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Image src="/logo-8.webp" alt="Logo" width={32} height={32} />
          <span className="bg-linear-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent font-extrabold">
            BookHub
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <Link
            href="/books"
            className={`text-sm font-medium ${isActive("/books")}`}
          >
            Books
          </Link>
          <Link
            href="/dashboard"
            className={`text-sm font-medium ${isActive("/dashboard")}`}
          >
            Dashboard
          </Link>
          <Link
            href="/admin"
            className={`text-sm font-medium ${isActive("/admin")}`}
          >
            Admin
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {mounted && (
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          )}

          <Button asChild variant="ghost" className="hidden md:inline-flex">
            <Link href="/auth/login">Login</Link>
          </Button>

          <Button asChild className="hidden md:inline-flex">
            <Link href="/auth/register">Sign Up</Link>
          </Button>

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t bg-background p-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <Link href="/books" className="text-sm font-medium">
              Books
            </Link>
            <Link href="/dashboard" className="text-sm font-medium">
              Dashboard
            </Link>
            <Link href="/admin" className="text-sm font-medium">
              Admin
            </Link>
            <Link href="/auth/login" className="text-sm font-medium">
              Login
            </Link>
            <Link href="/auth/register" className="text-sm font-medium">
              Sign Up
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
