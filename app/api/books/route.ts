import { type NextRequest, NextResponse } from "next/server"
import { searchBooks } from "@/lib/open-library"
import { getBooks } from "@/lib/db-helpers"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "12")
    const search = searchParams.get("search") || ""
    const category = searchParams.get("category") || ""

    // Default to "general" subject if no search or category is provided to ensuring we always get books
    const querySubject = category && category !== "all"
      ? category
      : (!search && !category) ? "general" : undefined

    const result = await searchBooks({
      query: search || undefined,
      subject: querySubject,
      page,
      limit,
    })

    return NextResponse.json({
      books: result.books,
      pagination: {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    })
  } catch (error) {
    console.error("Books fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const bookData = await request.json()

    const books = await getBooks()

    // Check if ISBN already exists
    const existingBook = await books.findOne({ isbn: bookData.isbn })
    if (existingBook) {
      return NextResponse.json({ error: "Book with this ISBN already exists" }, { status: 409 })
    }

    const newBook = {
      ...bookData,
      addedDate: new Date(),
      availableCopies: bookData.totalCopies,
    }

    const result = await books.insertOne(newBook)

    return NextResponse.json({
      success: true,
      book: {
        ...newBook,
        id: result.insertedId.toString(),
      },
    })
  } catch (error) {
    console.error("Book creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
