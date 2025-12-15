import { type NextRequest, NextResponse } from "next/server"
import { getBorrowRecords, toObjectId } from "@/lib/db-helpers"

export async function POST(request: NextRequest) {
  try {
    const { userId, bookId, bookTitle } = await request.json()

    if (!userId || !bookId) {
      return NextResponse.json({ error: "User ID and Book ID are required" }, { status: 400 })
    }

    const borrowRecords = await getBorrowRecords()

    const existingBorrow = await borrowRecords.findOne({
      userId: toObjectId(userId),
      bookWorkId: bookId,
      status: "borrowed",
    })

    if (existingBorrow) {
      return NextResponse.json({ error: "You have already borrowed this book" }, { status: 400 })
    }

    // Create borrow record
    const borrowDate = new Date()
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 14) // 14 days loan period

    const borrowRecord = {
      userId: toObjectId(userId),
      bookWorkId: bookId, // Store Open Library work ID instead of MongoDB book ID
      bookTitle: bookTitle || "Unknown Title",
      borrowDate,
      dueDate,
      returnDate: null,
      status: "borrowed",
      fine: 0,
      renewalCount: 0,
    }

    await borrowRecords.insertOne(borrowRecord)

    return NextResponse.json({
      success: true,
      borrowRecord: {
        ...borrowRecord,
        id: borrowRecord._id?.toString(),
      },
    })
  } catch (error) {
    console.error("[v0] Borrow error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
