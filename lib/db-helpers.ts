import clientPromise from "./mongodb"
import { ObjectId } from "mongodb"

export async function getDatabase() {
  const client = await clientPromise
  return client.db("library_management")
}

export async function getUsers() {
  const db = await getDatabase()
  return db.collection("users")
}

export async function getBooks() {
  const db = await getDatabase()
  return db.collection("books")
}

export async function getBorrowRecords() {
  const db = await getDatabase()
  return db.collection("borrowRecords")
}

export function toObjectId(id: string) {
  return new ObjectId(id)
}
