import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, Users, TrendingUp, Shield } from "lucide-react"

export default function HomePage() {
  return (
    <div className="">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-br from-indigo-950 via-purple-900 to-indigo-900 text-white">
        <div className="absolute inset-0 bg-[url('/abstract-books-pattern.jpg')] opacity-10" />

        <div className="container relative mx-auto px-4 py-20 md:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
              <Shield className="h-4 w-4" />
              <span>Presentation Library</span>
            </div>

            <h1 className="mb-6 text-balance text-5xl font-bold leading-tight md:text-6xl lg:text-7xl">
              Discover Your Next Great Read
            </h1>

            <p className="mb-8 text-pretty text-lg text-indigo-100 md:text-xl">
              Access thousands of books, manage your reading journey, and explore a world of knowledge at your
              fingertips.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-emerald-400 hover:bg-emerald-600">
                <Link href="/books">Browse Books</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <Link href="/auth/register">Join Now</Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { label: "Books Available", value: "10,000+", icon: BookOpen },
              { label: "Active Members", value: "5,000+", icon: Users },
              { label: "Books Borrowed", value: "50,000+", icon: TrendingUp },
            ].map((stat, index) => (
              <div key={index} className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <stat.icon className="mb-3 h-8 w-8 text-emerald-400" />
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-indigo-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Why Choose Our Library?</h2>
            <p className="text-muted-foreground">Everything you need for a seamless reading experience</p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Vast Collection",
                description: "Access thousands of books across multiple genres and categories",
                icon: "📚",
              },
              {
                title: "Easy Borrowing",
                description: "Simple one-click borrowing system with automatic due date tracking",
                icon: "🔖",
              },
              {
                title: "Personal Dashboard",
                description: "Track your reading history, favorites, and borrowed books in one place",
                icon: "📊",
              },
              {
                title: "Advanced Search",
                description: "Find books quickly with powerful search and filtering options",
                icon: "🔍",
              },
              {
                title: "Responsive Design",
                description: "Access from any device - desktop, tablet, or mobile",
                icon: "📱",
              },
              {
                title: "Admin Tools",
                description: "Comprehensive management tools for library administrators",
                icon: "⚙️",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="group rounded-xl border bg-card p-6 transition-all hover:border-primary hover:shadow-lg"
              >
                <div className="mb-4 text-4xl">{feature.icon}</div>
                <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 py-20 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Ready to Start Reading?</h2>
          <p className="mb-8 text-lg text-indigo-100">
            Join our community of readers and discover your next favorite book today
          </p>
          <Button asChild size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50">
            <Link href="/auth/register">Create Free Account</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
