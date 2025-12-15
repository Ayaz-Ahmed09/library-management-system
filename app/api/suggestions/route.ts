import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function POST(request: Request) {
    try {
        const { suggestion } = await request.json()

        if (!suggestion || typeof suggestion !== "string") {
            return NextResponse.json(
                { error: "Invalid suggestion" },
                { status: 400 }
            )
        }

        if (suggestion.length > 200) {
            return NextResponse.json(
                { error: "Suggestion must be 200 characters or less" },
                { status: 400 }
            )
        }

        const client = await clientPromise
        const db = client.db("library-management")

        await db.collection("suggestions").insertOne({
            text: suggestion,
            createdAt: new Date(),
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Failed to save suggestion:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
