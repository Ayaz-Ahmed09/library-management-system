"use client"

import { useState, useEffect, useCallback, memo } from "react"
import Link from "next/link"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Search, Grid3x3, List, ChevronLeft, ChevronRight, BookOpen, Image, Info, BookmarkPlus, Calendar, User as UserIcon, Hash, Loader2 } from "lucide-react"
import { ReactLenis } from '@studio-freight/react-lenis';
import { SuggestionBox } from "@/components/suggestion-box"

interface Book {
  id: string
  title: string
  author: string
  authors?: string[]
  category: string
  categories?: string[]
  coverImage: string
  publishYear?: number
  editionCount?: number
  previewLink?: string
}

const CATEGORIES = [
  "all",
  "fiction",
  "science_fiction",
  "fantasy",
  "romance",
  "history",
  "biography",
  "technology",
  "business",
  "philosophy",
  "art",
]

const BookDetailsDialog = ({ book, children }: { book: Book; children: React.ReactNode }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-3xl overflow-hidden ring-2 ring-white/10 bg-purple-500/20 p-2 text-focused text-white backdrop-blur-2xl md:max-h-[85vh]">
        <div className="flex flex-col md:flex-row h-full">
          {/* Cover Section */}
          <div className="flex flex-col items-center justify-center bg-black/20 p-8 md:w-1/3">
            <div className="relative aspect-4/3 w-50 overflow-hidden rounded-lg drop-shadow-2xl shadow-white transition-transform hover:scale-105">
              <img
                src={book.coverImage || "/placeholder.svg"}
                onError={(e) => (e.currentTarget.src = "Please Try Reloading The Page")}
                onLoad={blur}
                alt={book.title}
                className="h-full w-full object-scale-down"
              />
            </div>
            {book.previewLink && (
              <Button className="mt-6 w-full gap-2 bg-white/10 text-white hover:bg-white/20" variant="secondary" asChild>
                <a href={book.previewLink} target="_blank" rel="noopener noreferrer">
                  <BookOpen className="h-4 w-4" />
                  Read Online
                </a>
              </Button>
            )}
          </div>

          {/* Details Section */}
          <div className="flex flex-1 flex-col p-6 bg-linear-to-br from-transparent  ring-2 ring-white/10 bg-purple-400/20  text-focused text-white backdrop-blur-3xl">
            <DialogHeader className="mb-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <DialogTitle className="text-3xl font-bold tracking-tight text-white mb-2 line-clamp-2">
                    {book.title}
                  </DialogTitle>
                  <p className="text-lg text-purple-100 font-medium flex items-center gap-2">
                    <UserIcon className="w-4 h-4" /> {book.author}
                  </p>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-3 border-2 border-white">
                  <p className="text-xs text-purple-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Published
                  </p>
                  <p className="font-semibold">{book.publishYear || "Unknown"}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3 border-2 border-white">
                  <p className="text-xs text-purple-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Hash className="w-3 h-3" /> Editions
                  </p>
                  <p className="font-semibold">{book.editionCount || "1"}</p>
                </div>
                <div className="col-span-2 bg-white/5 rounded-lg p-3 border-2 border-white">
                  <p className="text-xs text-purple-300 uppercase tracking-wider mb-1">Categories</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {book.categories?.slice(0, 5).map((cat, i) => (
                      <Badge key={i} variant="secondary" className="bg-white/20 text-purple-100 hover:bg-purple-500/30 border-l-4 border-white">
                        {cat}
                      </Badge>
                    ))}
                    <Badge variant="secondary" className="bg-white/20 text-purple-100 hover:bg-purple-500/30 border-l-4 border-white">
                      {book.category}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-purple-200 uppercase tracking-wider">About this Book</h4>
                <p className="text-purple-100/80 leading-relaxed">
                  Discover the world of {book.title}. First published in {book.publishYear}, this work by {book.author} has captivated readers.
                  {book.editionCount ? ` It has been released in over ${book.editionCount} editions.` : ""}
                </p>
              </div>
            </div>

            <DialogFooter className="mt-8 pt-6 border-t border-white/10">
              <div className="w-full flex flex-col gap-3">
                <Button className="w-full gap-2 bg-purple-500 hover:bg-purple-600 text-white border-0 shadow-lg shadow-black/40 h-12 text-lg font-medium transition-all hover:scale-[1.02]" asChild>
                  <Link href="/auth/signup">
                    <BookmarkPlus className="w-5 h-5" />
                    Add to My Shelf
                  </Link>
                </Button>
                <p className="text-xs text-center text-purple-300/60">
                  Sign up to track your reading progress and manage your library.
                </p>
              </div>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Memoized BookCard component for performance optimization
const BookCard = memo(({ book, viewMode }: { book: Book; viewMode: "grid" | "list" }) => {

  if (viewMode === "list") {
    return (
      <ReactLenis>
        <Card className="group transition-all hover:shadow-lg hover:border-primary/50 overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex gap-6">
              <BookDetailsDialog book={book}>
                <div className="h-28 w-28 aspect-auto shrink-0 overflow-hidden rounded-lg bg-muted shadow-md cursor-pointer relative group/cover">
                  <img
                    src={book.coverImage || "blur"}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    onLoad={() => (book.coverImage = "LOADING.....")}
                    onError={() => (book.coverImage = "blur")}
                    alt={book.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover/cover:scale-110 p-3"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/cover:opacity-100 transition-opacity flex items-center justify-center">
                    <Info className="text-white w-8 h-8 drop-shadow-lg" />
                  </div>
                </div>
              </BookDetailsDialog>
              <div className="flex flex-1 flex-col justify-between py-1">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="mb-1 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {book.title}
                      </h3>
                      <p className="text-base text-muted-foreground font-medium">{book.author}</p>
                    </div>
                    <BookDetailsDialog book={book}>
                      <Button variant="ghost" size="icon" className="shrink-0 -mr-2 text-muted-foreground hover:text-primary">
                        <Info className="h-5 w-5" />
                      </Button>
                    </BookDetailsDialog>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-primary/5 text-primary hover:bg-primary/10 transition-colors uppercase text-[10px] tracking-wider">{book.category}</Badge>
                    {book.publishYear && <Badge variant="outline" className="text-xs tabular-nums">{book.publishYear}</Badge>}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <BookDetailsDialog book={book}>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Info className="h-4 w-4" /> Details
                    </Button>
                  </BookDetailsDialog>

                  {book.previewLink && (
                    <Button size="sm" asChild className="gap-2 shadow-sm">
                      <a href={book.previewLink} target="_blank" rel="noopener noreferrer">
                        <BookOpen className="h-4 w-4" />
                        Read
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </ReactLenis>
    )
  }

  return (
    <ReactLenis>
      <Card className="group h-full flex flex-col transition-all duration-300 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1 overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
          <Link href={`/books/${book.id}`} className="absolute inset-0 z-10" />
          <img
            src={book.coverImage || "/placeholder.svg"}
            alt={book.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex flex-col justify-end p-4">
            <BookDetailsDialog book={book}>
              <Button className="w-full bg-white/90 text-black hover:bg-white mb-2 font-semibold">
                Quick View
              </Button>
            </BookDetailsDialog>
          </div>
        </div>

        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="mb-2">
            <Badge variant="outline" className="w-fit mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">{book.category}</Badge>
            <Link href={`/books/${book.id}`} className="block group-hover:text-primary transition-colors">
              <h3 className="line-clamp-1 font-bold text-lg leading-tight">{book.title}</h3>
            </Link>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-1 font-medium">{book.author}</p>
          </div>
        </CardContent>

        <CardFooter className="p-5 pt-0 mt-auto grid grid-cols-2 gap-3">
          <BookDetailsDialog book={book}>
            <Button variant="secondary" size="sm" className="w-full">
              Details
            </Button>
          </BookDetailsDialog>

          {book.previewLink ? (
            <Button size="sm" className="w-full" asChild>
              <a href={book.previewLink} target="_blank" rel="noopener noreferrer">
                <BookOpen className="mr-2 h-3 w-3" />
                Read
              </a>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="w-full" disabled>
              Unavailable
            </Button>
          )}
        </CardFooter>
      </Card>
    </ReactLenis>
  )
})

BookCard.displayName = "BookCard"

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Use useCallback to memoize the fetch function
  const fetchBooks = useCallback(async () => {
    setLoading(true)
    try {
      const params = {
        page: currentPage.toString(),
        limit: "12",
        search: searchQuery,
        category: category === "all" ? "" : category,
      }

      // Updated to use axios for fetching
      console.log("Fetching books with params:", params)
      const response = await axios.get("/api/books", { params })
      console.log("Books API response:", response.data)

      const data = response.data

      setBooks(data.books || [])
      setTotalPages(data.pagination?.totalPages || 1)
    } catch (error) {
      console.error("[v0] Error fetching books:", error)
      setBooks([])
    } finally {
      setLoading(false)
    }
  }, [searchQuery, category, currentPage])

  // Trigger fetch when dependencies change
  useEffect(() => {
    // Debounce search if needed, but for now direct call
    const timer = setTimeout(() => {
      fetchBooks()
    }, 300) // simple debounce for search text
    return () => clearTimeout(timer)
  }, [fetchBooks])

  return (
    <div className="container mx-auto px-4 py-18">
      {/* Header */}
      <div className="mb-8 font-outfit">
        <h1 className="mb-2 text-balance text-4xl font-bold text-center ">Find Books</h1>
        <p className="text-muted-foreground text-center">Discover your next great read from millions of books via Open Library</p>
        <p className="text-muted-foreground text-center">This project is created by a student consider point out mistakes to help learning</p>

        <p className="text-muted-foreground text-center">All books are available for borrowing and reading online</p>
        <SuggestionBox />
      </div>

      {/* Search and Filters */}
      <div className="mb-8 flex flex-col lg:flex-row justify-between content-center gap-8 align-middle">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between ">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-6 w-6 -translate-y-1/2  text-fuchsia-500" />
            <Input
              placeholder="Search by title, author, or subject..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="pl-10 bg-fuchsia-100/40"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-4">
            <Select
              value={category}
              onValueChange={(value) => {
                setCategory(value)
                setCurrentPage(1)

              }}

            >
              <SelectTrigger className="w-[150px] bg-fuchsia-200/30">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1).replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <br />
            {/* View Mode Toggle */}
            <div className="flex gap-1 items-center mt-4  rounded-lg border p-2 text-fuchsia-500">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Books Display */}
      {loading ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : books.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <p className="mb-2 text-xl font-semibold">No books found</p>
          <p className="text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          {/* Grid View */}
          {viewMode === "grid" && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {books.map((book) => (
                <BookCard key={book.id} book={book} viewMode="grid" />
              ))}
            </div>
          )}

          {/* List View */}
          {viewMode === "list" && (
            <div className="space-y-4">
              {books.map((book) => (
                <BookCard key={book.id} book={book} viewMode="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="mt-8 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.max(2, p - 1))}
              disabled={currentPage === 2}
            >
              <ChevronLeft className="h-6 w-6 text-fuchsia-500 text-shadow-black drop-shadow-3xl" />
            </Button>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {currentPage} of {totalPages}
              </span>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-6 w-6 text-fuchsia-500 text-shadow-black drop-shadow-3xl" />
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
