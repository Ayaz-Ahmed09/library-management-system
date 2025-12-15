import { type NextRequest, NextResponse } from "next/server"
import { getBorrowRecords, toObjectId } from "@/lib/db-helpers"

export async function POST(request: NextRequest) {
  try {
    const { borrowId } = await request.json()

    if (!borrowId) {
      return NextResponse.json({ error: "Borrow ID is required" }, { status: 400 })
    }

    const borrowRecords = await getBorrowRecords()

    const borrowRecord = await borrowRecords.findOne({ _id: toObjectId(borrowId) })
    if (!borrowRecord) {
      return NextResponse.json({ error: "Borrow record not found" }, { status: 404 })
    }

    // Calculate fine if overdue
    const returnDate = new Date()
    const dueDate = new Date(borrowRecord.dueDate)
    let fine = 0

    if (returnDate > dueDate) {
      const daysOverdue = Math.ceil((returnDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
      fine = daysOverdue * 0.5 // $0.50 per day
    }

    await borrowRecords.updateOne(
      { _id: toObjectId(borrowId) },
      {
        $set: {
          returnDate,
          status: "returned",
          fine,
        },
      },
    )

    return NextResponse.json({
      success: true,
      fine,
    })
  } catch (error) {
    console.error("[v0] Return error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
