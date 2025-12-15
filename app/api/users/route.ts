import { type NextRequest, NextResponse } from "next/server"
import { getUsers } from "@/lib/db-helpers"

export async function GET(request: NextRequest) {
  try {
    const users = await getUsers()
    const allUsers = await users.find({}).toArray()

    // Remove passwords from response
    const usersWithoutPasswords = allUsers.map((user) => {
      const { password: _, ...userWithoutPassword } = user
      return {
        ...userWithoutPassword,
        id: user._id.toString(),
      }
    })

    return NextResponse.json({ users: usersWithoutPasswords })
  } catch (error) {
    console.error("[v0] Users fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
