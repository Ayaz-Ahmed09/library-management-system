/**
 * MongoDB Atlas Database Initialization Script
 *
 * This script creates collections and seeds mock data for the Library Management System
 *
 * Setup Instructions:
 * 1. Add MONGODB_URI to your environment variables
 * 2. Run: node scripts/seed-mongodb.js
 */

import { MongoClient } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI || "your_mongodb_atlas_connection_string"

// Mock data for seeding
const users = [
  {
    email: "admin@library.com",
    password: "$2b$10$YourHashedPasswordHere", // bcrypt hash of 'admin123'
    name: "Admin User",
    role: "admin",
    phone: "+1234567890",
    address: "123 Library St, Book City",
    avatar: "/admin-avatar.png",
    createdAt: new Date("2024-01-01"),
    membershipStatus: "active",
    borrowLimit: 999,
  },
  {
    email: "john.doe@example.com",
    password: "$2b$10$YourHashedPasswordHere", // bcrypt hash of 'member123'
    name: "John Doe",
    role: "member",
    phone: "+1234567891",
    address: "456 Reading Ave, Book City",
    avatar: "/male-student-studying.png",
    createdAt: new Date("2024-02-15"),
    membershipStatus: "active",
    borrowLimit: 5,
  },
  {
    email: "jane.smith@example.com",
    password: "$2b$10$YourHashedPasswordHere",
    name: "Jane Smith",
    role: "member",
    phone: "+1234567892",
    address: "789 Novel Ln, Book City",
    avatar: "/diverse-female-student.png",
    createdAt: new Date("2024-03-10"),
    membershipStatus: "active",
    borrowLimit: 5,
  },
]

const books = [
  {
    isbn: "9780143127550",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    publisher: "Penguin Classics",
    publishYear: 2018,
    category: "Classic Literature",
    language: "English",
    pages: 180,
    description: "The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.",
    coverImage: "/great-gatsby-book-cover.png",
    totalCopies: 5,
    availableCopies: 3,
    shelfLocation: "A-101",
    addedDate: new Date("2024-01-15"),
    condition: "Good",
  },
  {
    isbn: "9780061120084",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    publisher: "Harper Perennial",
    publishYear: 2006,
    category: "Classic Literature",
    language: "English",
    pages: 324,
    description: "A gripping tale of racial injustice and childhood innocence in the American South.",
    coverImage: "/to-kill-a-mockingbird-cover.png",
    totalCopies: 4,
    availableCopies: 2,
    shelfLocation: "A-102",
    addedDate: new Date("2024-01-16"),
    condition: "Excellent",
  },
  {
    isbn: "9780544003415",
    title: "1984",
    author: "George Orwell",
    publisher: "Houghton Mifflin Harcourt",
    publishYear: 2013,
    category: "Science Fiction",
    language: "English",
    pages: 328,
    description: "A dystopian social science fiction novel and cautionary tale about the dangers of totalitarianism.",
    coverImage: "/1984-book-cover.png",
    totalCopies: 6,
    availableCopies: 4,
    shelfLocation: "B-201",
    addedDate: new Date("2024-01-20"),
    condition: "Good",
  },
  {
    isbn: "9780316769174",
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    publisher: "Little, Brown and Company",
    publishYear: 2001,
    category: "Classic Literature",
    language: "English",
    pages: 277,
    description: "The experiences of a teenager in New York City after being expelled from prep school.",
    coverImage: "/catcher-in-the-rye-cover.png",
    totalCopies: 3,
    availableCopies: 1,
    shelfLocation: "A-103",
    addedDate: new Date("2024-01-25"),
    condition: "Fair",
  },
  {
    isbn: "9780547928227",
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    publisher: "Houghton Mifflin Harcourt",
    publishYear: 2012,
    category: "Fantasy",
    language: "English",
    pages: 310,
    description: "A fantasy novel about the quest of home-loving hobbit Bilbo Baggins.",
    coverImage: "/the-hobbit-book-cover.png",
    totalCopies: 5,
    availableCopies: 5,
    shelfLocation: "C-301",
    addedDate: new Date("2024-02-01"),
    condition: "Excellent",
  },
  {
    isbn: "9780141439518",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    publisher: "Penguin Classics",
    publishYear: 2002,
    category: "Romance",
    language: "English",
    pages: 279,
    description: "A romantic novel of manners set in Georgian England.",
    coverImage: "/pride-and-prejudice-cover.png",
    totalCopies: 4,
    availableCopies: 3,
    shelfLocation: "D-401",
    addedDate: new Date("2024-02-05"),
    condition: "Good",
  },
  {
    isbn: "9780743273565",
    title: "The Great Escape",
    author: "Paul Brickhill",
    publisher: "Simon & Schuster",
    publishYear: 2004,
    category: "History",
    language: "English",
    pages: 272,
    description: "The story of the mass escape from Stalag Luft III in March 1944.",
    coverImage: "/the-great-escape-book-cover.jpg",
    totalCopies: 3,
    availableCopies: 3,
    shelfLocation: "E-501",
    addedDate: new Date("2024-02-10"),
    condition: "Good",
  },
  {
    isbn: "9780345339683",
    title: "The Foundation",
    author: "Isaac Asimov",
    publisher: "Bantam Spectra",
    publishYear: 1991,
    category: "Science Fiction",
    language: "English",
    pages: 255,
    description: "A science fiction novel about the fall and rise of civilizations.",
    coverImage: "/foundation-asimov-book-cover.jpg",
    totalCopies: 4,
    availableCopies: 2,
    shelfLocation: "B-202",
    addedDate: new Date("2024-02-15"),
    condition: "Excellent",
  },
]

const borrowRecords = [
  {
    userId: null, // Will be set after user insertion
    bookId: null, // Will be set after book insertion
    borrowDate: new Date("2024-11-01"),
    dueDate: new Date("2024-11-15"),
    returnDate: new Date("2024-11-14"),
    status: "returned",
    fine: 0,
    renewalCount: 0,
  },
  {
    userId: null,
    bookId: null,
    borrowDate: new Date("2024-12-01"),
    dueDate: new Date("2024-12-15"),
    returnDate: null,
    status: "borrowed",
    fine: 0,
    renewalCount: 1,
  },
]

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI)

  try {
    console.log("Connecting to MongoDB Atlas...")
    await client.connect()
    console.log("Connected successfully!")

    const db = client.db("library_management")

    // Drop existing collections (optional - for clean slate)
    console.log("\nDropping existing collections...")
    const collections = await db.listCollections().toArray()
    for (const collection of collections) {
      await db.collection(collection.name).drop()
      console.log(`Dropped collection: ${collection.name}`)
    }

    // Create collections with validation schemas
    console.log("\nCreating collections...")

    // Users collection
    await db.createCollection("users", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["email", "password", "name", "role"],
          properties: {
            email: { bsonType: "string", pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$" },
            password: { bsonType: "string" },
            name: { bsonType: "string" },
            role: { enum: ["admin", "member", "guest"] },
            phone: { bsonType: "string" },
            membershipStatus: { enum: ["active", "suspended", "expired"] },
          },
        },
      },
    })
    console.log("Created users collection")

    // Books collection
    await db.createCollection("books", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["isbn", "title", "author", "category"],
          properties: {
            isbn: { bsonType: "string" },
            title: { bsonType: "string" },
            author: { bsonType: "string" },
            category: { bsonType: "string" },
            totalCopies: { bsonType: "int", minimum: 0 },
            availableCopies: { bsonType: "int", minimum: 0 },
          },
        },
      },
    })
    console.log("Created books collection")

    // Borrow records collection
    await db.createCollection("borrowRecords")
    console.log("Created borrowRecords collection")

    // Create indexes for performance
    console.log("\nCreating indexes...")
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("books").createIndex({ isbn: 1 }, { unique: true })
    await db.collection("books").createIndex({ title: "text", author: "text", category: "text" })
    await db.collection("borrowRecords").createIndex({ userId: 1 })
    await db.collection("borrowRecords").createIndex({ bookId: 1 })
    await db.collection("borrowRecords").createIndex({ status: 1 })
    console.log("Indexes created successfully")

    // Insert users
    console.log("\nInserting users...")
    const userResult = await db.collection("users").insertMany(users)
    console.log(`Inserted ${userResult.insertedCount} users`)

    // Insert books
    console.log("\nInserting books...")
    const bookResult = await db.collection("books").insertMany(books)
    console.log(`Inserted ${bookResult.insertedCount} books`)

    // Insert borrow records with actual IDs
    console.log("\nInserting borrow records...")
    const insertedUserIds = Object.values(userResult.insertedIds)
    const insertedBookIds = Object.values(bookResult.insertedIds)

    borrowRecords[0].userId = insertedUserIds[1] // John Doe
    borrowRecords[0].bookId = insertedBookIds[0] // The Great Gatsby
    borrowRecords[1].userId = insertedUserIds[2] // Jane Smith
    borrowRecords[1].bookId = insertedBookIds[3] // The Catcher in the Rye

    const borrowResult = await db.collection("borrowRecords").insertMany(borrowRecords)
    console.log(`Inserted ${borrowResult.insertedCount} borrow records`)

    // Display summary
    console.log("\n" + "=".repeat(50))
    console.log("DATABASE SEEDING COMPLETED SUCCESSFULLY!")
    console.log("=".repeat(50))
    console.log("\nSummary:")
    console.log(`- Users: ${userResult.insertedCount}`)
    console.log(`- Books: ${bookResult.insertedCount}`)
    console.log(`- Borrow Records: ${borrowResult.insertedCount}`)
    console.log("\nTest Credentials:")
    console.log("Admin: admin@library.com / admin123")
    console.log("Member: john.doe@example.com / member123")
    console.log("Member: jane.smith@example.com / member123")
  } catch (error) {
    console.error("Error seeding database:", error)
    throw error
  } finally {
    await client.close()
    console.log("\nDatabase connection closed.")
  }
}

// Run the seed function
seedDatabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
