import { type NextRequest, NextResponse } from "next/server"
import { getUsers, toObjectId } from "@/lib/db-helpers"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const users = await getUsers()
    const user = await users.findOne({ _id: toObjectId(params.id) })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      ...userWithoutPassword,
      id: user._id.toString(),
    })
  } catch (error) {
    console.error("[v0] User fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const updateData = await request.json()
    const users = await getUsers()

    // Remove fields that shouldn't be updated directly
    delete updateData.password
    delete updateData.role
    delete updateData._id
    delete updateData.id

    const result = await users.updateOne({ _id: toObjectId(params.id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] User update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
