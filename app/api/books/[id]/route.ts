import { type NextRequest, NextResponse } from "next/server"
import { getBookByWorkId } from "@/lib/open-library"
import { getBooks } from "@/lib/db-helpers";

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const books = await getBooks()

    if (!books.findOne({ id: params.id })) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 })
    } else {
      return NextResponse.json(books)
    }


  } catch (error) {
    console.error(" Book fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const updateData = await request.json()
    // Placeholder for future implementation if needed
    const books = await getBooks()
  } catch (error) {
    console.error(" Book update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
//   const result = await books?.updateOne({ id: params.id }, { $set: updateData })

//   if (result?.matchedCount === 0) {
//     return NextResponse.json({ error: "Book not found" }, { status: 404 })
//   }

//   return NextResponse.json({ success: true })
// } catch (error) {
//   console.error("[v0] Book update error:", error)
//   return NextResponse.json({ error: "Internal server error" }, { status: 500 })
// }
// }

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const book = await getBookByWorkId(params.id)

    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 })
    }

    return NextResponse.json(book)
  } catch (error) {
    console.error("[v0] Book deletion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
