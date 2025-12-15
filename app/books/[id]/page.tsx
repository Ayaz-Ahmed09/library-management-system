"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, BookOpen, Calendar, Globe, Hash, Loader2, Star, TrendingUp } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"

interface Book {
  id: string
  isbn?: string
  title: string
  author: string
  authors?: string[]
  publisher?: string
  publishYear?: number
  category: string
  categories?: string[]
  language?: string
  pages?: number
  description?: string
  coverImage: string
  rating?: number
  editionCount?: number
  previewLink?: string
  readingStats?: {
    wantToRead: number
    currentlyReading: number
    alreadyRead: number
  }
}

export default function BookDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [borrowing, setBorrowing] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchBook()
    }
  }, [params.id])

  const fetchBook = async () => {
    try {
      // Use axios for consistency
      const response = await axios.get(`/api/books/${params.id}`)
      if (response.status === 200) {
        setBook(response.data)
      }
    } catch (error) {
      console.error("[v0] Error fetching book:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBorrow = async () => {
    if (!user) {
      toast.error("Please login to borrow books")
      router.push("/auth/login")
      return
    }

    setBorrowing(true)
    try {
      const response = await axios.post("/api/borrow", {
        userId: user.id,
        bookId: book?.id,
        bookTitle: book?.title,
      })

      if (response.status === 200) {
        toast.success("Book borrowed successfully! Due in 14 days.")
        router.push("/dashboard")
      }
    } catch (error: any) {
      const msg = error.response?.data?.error || "Failed to borrow book"
      toast.error(msg)
    } finally {
      setBorrowing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex min-h-[400px] flex-col items-center justify-center">
          <p className="mb-4 text-xl font-semibold">Book not found</p>
          <Button asChild>
            <Link href="/books">Back to Books</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/books">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Books
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Book Cover */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-6">
              <div className="aspect-[2/3] overflow-hidden rounded-lg bg-muted">
                <img
                  src={book.coverImage || "/placeholder.svg"}
                  alt={book.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-6 space-y-4">
                <Button className="w-full" size="lg" onClick={handleBorrow} disabled={borrowing}>
                  {borrowing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Borrowing...
                    </>
                  ) : (
                    <>
                      <BookOpen className="mr-2 h-4 w-4" />
                      Borrow Book
                    </>
                  )}
                </Button>

                {book.previewLink && (
                  <Button variant="outline" className="w-full" size="lg" asChild>
                    <a href={book.previewLink} target="_blank" rel="noopener noreferrer">
                      <BookOpen className="mr-2 h-4 w-4" />
                      Read / Preview
                    </a>
                  </Button>
                )}

                {book.readingStats && (
                  <div className="space-y-2 rounded-lg bg-muted p-4">
                    <h3 className="text-sm font-semibold">Reading Statistics</h3>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Want to Read</span>
                        <span className="font-medium">{book.readingStats.wantToRead.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Currently Reading</span>
                        <span className="font-medium">{book.readingStats.currentlyReading.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Already Read</span>
                        <span className="font-medium">{book.readingStats.alreadyRead.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Book Details */}
        <div className="space-y-6 lg:col-span-2">
          <div>
            <h1 className="mb-2 text-balance text-4xl font-bold">{book.title}</h1>
            <p className="mb-4 text-xl text-muted-foreground">by {book.author}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">{book.category}</Badge>
              {book.rating && (
                <Badge variant="secondary" className="gap-1">
                  <Star className="h-3 w-3 fill-current" />
                  {book.rating.toFixed(1)}
                </Badge>
              )}
              {book.editionCount && (
                <Badge variant="outline" className="gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {book.editionCount} editions
                </Badge>
              )}
              {book.language && <Badge variant="outline">{book.language.toUpperCase()}</Badge>}
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="mb-3 text-2xl font-semibold">Description</h2>
            <p className="text-pretty leading-relaxed text-muted-foreground">{book.description}</p>
          </div>

          <Separator />

          <Card>
            <CardHeader>
              <CardTitle>Book Information</CardTitle>
              <CardDescription>Detailed specifications and metadata from Open Library</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {book.isbn && (
                  <div className="flex items-center gap-3">
                    <Hash className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">ISBN</p>
                      <p className="font-medium">{book.isbn}</p>
                    </div>
                  </div>
                )}

                {book.publisher && (
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Publisher</p>
                      <p className="font-medium">{book.publisher}</p>
                    </div>
                  </div>
                )}

                {book.publishYear && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">First Published</p>
                      <p className="font-medium">{book.publishYear}</p>
                    </div>
                  </div>
                )}

                {book.pages && (
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Pages</p>
                      <p className="font-medium">{book.pages}</p>
                    </div>
                  </div>
                )}

                {book.language && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Language</p>
                      <p className="font-medium">{book.language.toUpperCase()}</p>
                    </div>
                  </div>
                )}
              </div>

              {book.categories && book.categories.length > 1 && (
                <div className="mt-4">
                  <p className="mb-2 text-sm text-muted-foreground">Related Subjects</p>
                  <div className="flex flex-wrap gap-2">
                    {book.categories.slice(0, 8).map((cat, idx) => (
                      <Badge key={idx} variant="outline">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
