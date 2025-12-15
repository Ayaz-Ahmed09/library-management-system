import { type NextRequest, NextResponse } from "next/server"
import { getUsers, getBorrowRecords } from "@/lib/db-helpers"

export async function GET(request: NextRequest) {
  try {
    const users = await getUsers()
    const borrowRecords = await getBorrowRecords()

    const totalMembers = await users.countDocuments({ role: "member" })
    const activeBorrows = await borrowRecords.countDocuments({ status: "borrowed" })
    const overdueBooks = await borrowRecords.countDocuments({
      status: "borrowed",
      dueDate: { $lt: new Date() },
    })

    // Get recent activities
    const recentBorrows = await borrowRecords.find().sort({ borrowDate: -1 }).limit(10).toArray()

    return NextResponse.json({
      stats: {
        totalBooks: 0, // No longer tracking in database
        totalMembers,
        activeBorrows,
        overdueBooks,
      },
      recentBorrows: recentBorrows.map((record) => ({
        ...record,
        id: record._id.toString(),
      })),
    })
  } catch (error) {
    console.error("[v0] Stats fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
