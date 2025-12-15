module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/open-library.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Open Library API Helper Functions
 * Documentation: https://openlibrary.org/dev/docs/api
 */ __turbopack_context__.s([
    "getBookByISBN",
    ()=>getBookByISBN,
    "getBookByWorkId",
    ()=>getBookByWorkId,
    "getBooksBySubject",
    ()=>getBooksBySubject,
    "searchBooks",
    ()=>searchBooks
]);
const OPEN_LIBRARY_BASE = "https://openlibrary.org";
const OPEN_LIBRARY_COVERS = "https://covers.openlibrary.org/b";
async function searchBooks(params) {
    try {
        const { query, title, author, subject, page = 1, limit = 12 } = params;
        const offset = (page - 1) * limit;
        // Build search query
        const searchParams = new URLSearchParams({
            limit: limit.toString(),
            offset: offset.toString(),
            fields: "key,title,author_name,author_key,first_publish_year,isbn,cover_i,publisher,subject,language,number_of_pages_median,edition_count,ratings_average,want_to_read_count,currently_reading_count,already_read_count"
        });
        if (query) {
            searchParams.append("q", query);
        } else {
            if (title) searchParams.append("title", title);
            if (author) searchParams.append("author", author);
            if (subject) searchParams.append("subject", subject);
        }
        const response = await fetch(`${OPEN_LIBRARY_BASE}/search.json?${searchParams}`, {
            headers: {
                "User-Agent": "LibraryManagementSystem/1.0 (contact@library.com)"
            }
        });
        if (!response.ok) {
            throw new Error(`Open Library API error: ${response.status}`);
        }
        const data = await response.json();
        const books = data.docs.map((doc)=>transformOpenLibraryBook(doc));
        return {
            books,
            total: data.numFound,
            page,
            totalPages: Math.ceil(data.numFound / limit)
        };
    } catch (error) {
        console.error("[v0] Open Library search error:", error);
        throw error;
    }
}
async function getBookByWorkId(workId) {
    try {
        const response = await fetch(`${OPEN_LIBRARY_BASE}/works/${workId}.json`, {
            headers: {
                "User-Agent": "LibraryManagementSystem/1.0 (contact@library.com)"
            }
        });
        if (!response.ok) return null;
        const data = await response.json();
        // Get editions for additional data
        const editionsResponse = await fetch(`${OPEN_LIBRARY_BASE}/works/${workId}/editions.json?limit=1`, {
            headers: {
                "User-Agent": "LibraryManagementSystem/1.0 (contact@library.com)"
            }
        });
        let editionData = null;
        if (editionsResponse.ok) {
            editionData = await editionsResponse.json();
        }
        return transformWorkToBook(data, editionData);
    } catch (error) {
        console.error("[v0] Open Library work fetch error:", error);
        return null;
    }
}
async function getBookByISBN(isbn) {
    try {
        const response = await fetch(`${OPEN_LIBRARY_BASE}/isbn/${isbn}.json`, {
            headers: {
                "User-Agent": "LibraryManagementSystem/1.0 (contact@library.com)"
            }
        });
        if (!response.ok) return null;
        const data = await response.json();
        return transformEditionToBook(data);
    } catch (error) {
        console.error("[v0] Open Library ISBN fetch error:", error);
        return null;
    }
}
async function getBooksBySubject(subject, limit = 12) {
    try {
        const response = await fetch(`${OPEN_LIBRARY_BASE}/subjects/${subject.toLowerCase().replace(/ /g, "_")}.json?limit=${limit}`, {
            headers: {
                "User-Agent": "LibraryManagementSystem/1.0 (contact@library.com)"
            }
        });
        if (!response.ok) return [];
        const data = await response.json();
        return data.works?.map((work)=>transformSubjectWork(work)) || [];
    } catch (error) {
        console.error("[v0] Open Library subject fetch error:", error);
        return [];
    }
}
/**
 * Transform Open Library search result to BookDetails
 */ function transformOpenLibraryBook(doc) {
    const workId = doc.key.replace("/works/", "");
    const category = doc.subject?.[0] || "General";
    const coverImage = doc.cover_i ? `${OPEN_LIBRARY_COVERS}/id/${doc.cover_i}-L.jpg` : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(doc.title + " book cover")}`;
    return {
        id: workId,
        title: doc.title,
        author: doc.author_name?.[0] || "Unknown Author",
        authors: doc.author_name || [
            "Unknown Author"
        ],
        isbn: doc.isbn?.[0],
        coverImage,
        category,
        categories: doc.subject?.slice(0, 5) || [
            category
        ],
        publishYear: doc.first_publish_year,
        publisher: doc.publisher?.[0],
        pages: doc.number_of_pages_median,
        language: doc.language?.[0],
        rating: doc.ratings_average,
        editionCount: doc.edition_count,
        readingStats: {
            wantToRead: doc.want_to_read_count || 0,
            currentlyReading: doc.currently_reading_count || 0,
            alreadyRead: doc.already_read_count || 0
        }
    };
}
/**
 * Transform Open Library Work to BookDetails
 */ function transformWorkToBook(work, editionData) {
    const workId = work.key.replace("/works/", "");
    const firstEdition = editionData?.entries?.[0];
    const description = typeof work.description === "string" ? work.description : work.description?.value || "No description available.";
    const coverImage = work.covers?.[0] ? `${OPEN_LIBRARY_COVERS}/id/${work.covers[0]}-L.jpg` : firstEdition?.covers?.[0] ? `${OPEN_LIBRARY_COVERS}/id/${firstEdition.covers[0]}-L.jpg` : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(work.title + " book cover")}`;
    return {
        id: workId,
        title: work.title,
        author: work.authors?.[0]?.author?.key?.replace("/authors/", "") || "Unknown Author",
        authors: work.authors?.map((a)=>a.author?.key?.replace("/authors/", "")) || [
            "Unknown Author"
        ],
        isbn: firstEdition?.isbn_13?.[0] || firstEdition?.isbn_10?.[0],
        coverImage,
        category: work.subjects?.[0] || "General",
        categories: work.subjects?.slice(0, 5) || [
            "General"
        ],
        publishYear: firstEdition?.publish_date ? Number.parseInt(firstEdition.publish_date) : undefined,
        publisher: firstEdition?.publishers?.[0],
        pages: firstEdition?.number_of_pages,
        description,
        language: firstEdition?.languages?.[0]?.key?.replace("/languages/", "")
    };
}
/**
 * Transform Open Library Edition to BookDetails
 */ function transformEditionToBook(edition) {
    const workId = edition.works?.[0]?.key?.replace("/works/", "") || `edition-${edition.key.replace("/books/", "")}`;
    const coverImage = edition.covers?.[0] ? `${OPEN_LIBRARY_COVERS}/id/${edition.covers[0]}-L.jpg` : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(edition.title + " book cover")}`;
    return {
        id: workId,
        title: edition.title,
        author: edition.authors?.[0]?.key?.replace("/authors/", "") || "Unknown Author",
        authors: edition.authors?.map((a)=>a.key?.replace("/authors/", "")) || [
            "Unknown Author"
        ],
        isbn: edition.isbn_13?.[0] || edition.isbn_10?.[0],
        coverImage,
        category: edition.subjects?.[0] || "General",
        categories: edition.subjects?.slice(0, 5) || [
            "General"
        ],
        publishYear: edition.publish_date ? Number.parseInt(edition.publish_date) : undefined,
        publisher: edition.publishers?.[0],
        pages: edition.number_of_pages,
        description: edition.description?.value || edition.description || "No description available.",
        language: edition.languages?.[0]?.key?.replace("/languages/", "")
    };
}
/**
 * Transform subject work to BookDetails
 */ function transformSubjectWork(work) {
    const workId = work.key.replace("/works/", "");
    const coverImage = work.cover_id ? `${OPEN_LIBRARY_COVERS}/id/${work.cover_id}-L.jpg` : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(work.title + " book cover")}`;
    return {
        id: workId,
        title: work.title,
        author: work.authors?.[0]?.name || "Unknown Author",
        authors: work.authors?.map((a)=>a.name) || [
            "Unknown Author"
        ],
        coverImage,
        category: work.subject?.[0] || "General",
        categories: work.subject?.slice(0, 5) || [
            "General"
        ],
        publishYear: work.first_publish_year
    };
}
}),
"[externals]/mongodb [external] (mongodb, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("mongodb", () => require("mongodb"));

module.exports = mod;
}),
"[project]/lib/mongodb.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
;
if (!process.env.MONGODB_URI) {
    throw new Error("Please add your MONGODB_URI to environment variables");
}
const uri = process.env.MONGODB_URI;
const options = {};
let client;
let clientPromise;
if ("TURBOPACK compile-time truthy", 1) {
    // In development mode, use a global variable to preserve the connection
    const globalWithMongo = /*TURBOPACK member replacement*/ __turbopack_context__.g;
    if (!globalWithMongo._mongoClientPromise) {
        client = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["MongoClient"](uri, options);
        globalWithMongo._mongoClientPromise = client.connect();
    }
    clientPromise = globalWithMongo._mongoClientPromise;
} else //TURBOPACK unreachable
;
const __TURBOPACK__default__export__ = clientPromise;
}),
"[project]/lib/db-helpers.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getBooks",
    ()=>getBooks,
    "getBorrowRecords",
    ()=>getBorrowRecords,
    "getDatabase",
    ()=>getDatabase,
    "getUsers",
    ()=>getUsers,
    "toObjectId",
    ()=>toObjectId
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/mongodb.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
;
;
async function getDatabase() {
    const client = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"];
    return client.db("library_management");
}
async function getUsers() {
    const db = await getDatabase();
    return db.collection("users");
}
async function getBooks() {
    const db = await getDatabase();
    return db.collection("books");
}
async function getBorrowRecords() {
    const db = await getDatabase();
    return db.collection("borrowRecords");
}
function toObjectId(id) {
    return new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](id);
}
}),
"[project]/app/api/books/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$10_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.0.10_react-dom@19.2.0_react@19.2.0__react@19.2.0/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$open$2d$library$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/open-library.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2d$helpers$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db-helpers.ts [app-route] (ecmascript)");
;
;
;
async function GET(request) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const page = Number.parseInt(searchParams.get("page") || "1");
        const limit = Number.parseInt(searchParams.get("limit") || "12");
        const search = searchParams.get("search") || "";
        const category = searchParams.get("category") || "";
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$open$2d$library$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["searchBooks"])({
            query: search || undefined,
            subject: category && category !== "all" ? category : undefined,
            page,
            limit
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$10_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            books: result.books,
            pagination: {
                page: result.page,
                limit,
                total: result.total,
                totalPages: result.totalPages
            }
        });
    } catch (error) {
        console.error("[v0] Books fetch error:", error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$10_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Internal server error"
        }, {
            status: 500
        });
    }
}
async function POST(request) {
    try {
        const bookData = await request.json();
        const books = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2d$helpers$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getBooks"])();
        // Check if ISBN already exists
        const existingBook = await books.findOne({
            isbn: bookData.isbn
        });
        if (existingBook) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$10_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Book with this ISBN already exists"
            }, {
                status: 409
            });
        }
        const newBook = {
            ...bookData,
            addedDate: new Date(),
            availableCopies: bookData.totalCopies
        };
        const result = await books.insertOne(newBook);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$10_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            book: {
                ...newBook,
                id: result.insertedId.toString()
            }
        });
    } catch (error) {
        console.error("[v0] Book creation error:", error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$10_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Internal server error"
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__47c4b431._.js.map