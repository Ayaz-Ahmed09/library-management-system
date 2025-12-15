import { type NextRequest, NextResponse } from "next/server"
import { getBorrowRecords, toObjectId } from "@/lib/db-helpers"
import { getBookByWorkId } from "@/lib/open-library"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const borrowRecords = await getBorrowRecords()

    const records = await borrowRecords
      .find({ userId: toObjectId(params.id) })
      .sort({ borrowDate: -1 })
      .toArray()

    const enrichedRecords = await Promise.all(
      records.map(async (record) => {
        let bookData = {
          title: record.bookTitle || "Unknown",
          author: "Unknown",
          coverImage: "",
        }

        // Try to fetch book details from Open Library
        if (record.bookWorkId) {
          try {
            const book = await getBookByWorkId(record.bookWorkId)
            if (book) {
              bookData = {
                title: book.title,
                author: book.author,
                coverImage: book.coverImage,
              }
            }
          } catch (error) {
            console.error("[v0] Error fetching book details:", error)
          }
        }

        return {
          id: record._id.toString(),
          bookId: record.bookWorkId,
          bookTitle: bookData.title,
          bookAuthor: bookData.author,
          bookCover: bookData.coverImage,
          borrowDate: record.borrowDate,
          dueDate: record.dueDate,
          returnDate: record.returnDate,
          status: record.status,
          fine: record.fine || 0,
        }
      }),
    )

    return NextResponse.json({ records: enrichedRecords })
  } catch (error) {
    console.error("[v0] Borrow records fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
