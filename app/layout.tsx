import type React from "react"
import type { Metadata } from "next"
import { Outfit, Lato } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Providers } from "@/components/providers"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { AuthProvider } from "@/components/auth-provider"
import { Toaster } from "@/components/ui/sonner"

const outfit = Outfit({ subsets: ["latin"], display: "swap" })
const lato = Lato({ subsets: ["latin"], weight: ["300", "400"], display: "swap" })

export const metadata: Metadata = {
  title: "Presentation Library",
  description: "A comprehensive library management system with advanced search, borrowing, and member management",
  generator: "DEVELOPED BY AYAZ",
  icons: {
    icon: [
      {
        url: "/webicon.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/webicon.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/logo-8.webp",
        type: "image/svg+xml",
      },
    ],
    apple: "/webicon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.className} ${lato.className} antialiased`}>
        <Providers>
          <AuthProvider>

            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>

            <Toaster />
          </AuthProvider>
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
