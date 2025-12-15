"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Clock, TrendingUp, User, Calendar, AlertCircle, Loader2 } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import Link from "next/link"

interface BorrowRecord {
  id: string
  bookId: string
  bookTitle: string
  bookAuthor: string
  bookCover: string
  borrowDate: string
  dueDate: string
  returnDate: string | null
  status: "borrowed" | "returned" | "overdue"
  fine: number
}

export default function DashboardPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([])
  const [stats, setStats] = useState({
    currentlyBorrowed: 0,
    totalBorrowed: 0,
    overdueBooks: 0,
    totalFines: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login")
      return
    }

    if (user) {
      fetchDashboardData()
    }
  }, [user, authLoading])

  const fetchDashboardData = async () => {
    try {
      // Fetch borrow records for the user
      const response = await fetch(`/api/users/${user?.id}/borrows`)
      if (response.ok) {
        const data = await response.json()
        setBorrowRecords(data.records || [])

        // Calculate stats
        const currentBorrowed = data.records?.filter((r: BorrowRecord) => r.status === "borrowed").length || 0
        const overdue =
          data.records?.filter((r: BorrowRecord) => r.status === "borrowed" && new Date(r.dueDate) < new Date())
            .length || 0
        const totalFines = data.records?.reduce((sum: number, r: BorrowRecord) => sum + (r.fine || 0), 0) || 0

        setStats({
          currentlyBorrowed: currentBorrowed,
          totalBorrowed: data.records?.length || 0,
          overdueBooks: overdue,
          totalFines,
        })
      }
    } catch (error) {
      console.error("[v0] Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  const currentBorrows = borrowRecords.filter((r) => r.status === "borrowed")
  const borrowHistory = borrowRecords.filter((r) => r.status === "returned")

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}!</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/profile">
            <User className="mr-2 h-4 w-4" />
            Edit Profile
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Currently Borrowed</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.currentlyBorrowed}</div>
            <p className="text-xs text-muted-foreground">Out of {user.borrowLimit || 5} limit</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Borrowed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBorrowed}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Books</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.overdueBooks > 0 ? "text-red-600" : ""}`}>
              {stats.overdueBooks}
            </div>
            <p className="text-xs text-muted-foreground">Return soon</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fines</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalFines.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Outstanding</p>
          </CardContent>
        </Card>
      </div>

      {/* Borrowed Books Tabs */}
      <Tabs defaultValue="current" className="space-y-6">
        <TabsList>
          <TabsTrigger value="current">Currently Borrowed ({currentBorrows.length})</TabsTrigger>
          <TabsTrigger value="history">History ({borrowHistory.length})</TabsTrigger>
        </TabsList>

        {/* Current Borrows */}
        <TabsContent value="current" className="space-y-4">
          {currentBorrows.length === 0 ? (
            <Card>
              <CardContent className="flex min-h-[200px] flex-col items-center justify-center">
                <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="mb-2 text-lg font-semibold">No books currently borrowed</p>
                <p className="mb-4 text-muted-foreground">Start exploring our collection!</p>
                <Button asChild>
                  <Link href="/books">Browse Books</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            currentBorrows.map((record) => {
              const dueDate = new Date(record.dueDate)
              const today = new Date()
              const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
              const isOverdue = daysUntilDue < 0

              return (
                <Card key={record.id}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="h-32 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                        <img
                          src={record.bookCover || "/placeholder.svg"}
                          alt={record.bookTitle}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <Link href={`/books/${record.bookId}`}>
                            <h3 className="mb-1 text-lg font-semibold hover:text-primary">{record.bookTitle}</h3>
                          </Link>
                          <p className="mb-3 text-muted-foreground">{record.bookAuthor}</p>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">
                              <Calendar className="mr-1 h-3 w-3" />
                              Borrowed: {new Date(record.borrowDate).toLocaleDateString()}
                            </Badge>
                            <Badge variant={isOverdue ? "destructive" : "secondary"}>
                              <Clock className="mr-1 h-3 w-3" />
                              Due: {dueDate.toLocaleDateString()}
                              {isOverdue ? ` (${Math.abs(daysUntilDue)} days overdue)` : ` (${daysUntilDue} days left)`}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/return/${record.id}`}>Return Book</Link>
                          </Button>
                          {record.fine > 0 && (
                            <span className="text-sm font-semibold text-red-600">Fine: ${record.fine.toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="space-y-4">
          {borrowHistory.length === 0 ? (
            <Card>
              <CardContent className="flex min-h-[200px] flex-col items-center justify-center">
                <Clock className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-lg font-semibold">No borrowing history yet</p>
              </CardContent>
            </Card>
          ) : (
            borrowHistory.map((record) => (
              <Card key={record.id}>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img
                        src={record.bookCover || "/placeholder.svg"}
                        alt={record.bookTitle}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <Link href={`/books/${record.bookId}`}>
                          <h3 className="mb-1 font-semibold hover:text-primary">{record.bookTitle}</h3>
                        </Link>
                        <p className="mb-2 text-sm text-muted-foreground">{record.bookAuthor}</p>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="text-muted-foreground">
                            Borrowed: {new Date(record.borrowDate).toLocaleDateString()}
                          </span>
                          <span className="text-muted-foreground">→</span>
                          <span className="text-muted-foreground">
                            Returned: {record.returnDate ? new Date(record.returnDate).toLocaleDateString() : "N/A"}
                          </span>
                        </div>
                      </div>
                      {record.fine > 0 && (
                        <Badge variant="destructive" className="w-fit">
                          Fine Paid: ${record.fine.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
