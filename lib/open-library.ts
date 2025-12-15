import axios from "axios"

/**
 * Open Library API Helper Functions
 * Documentation: https://openlibrary.org/dev/docs/api
 */

export interface OpenLibraryBook {
  key: string
  title: string
  author_name?: string[]
  author_key?: string[]
  first_publish_year?: number
  isbn?: string[]
  cover_i?: number
  publisher?: string[]
  subject?: string[]
  language?: string[]
  number_of_pages_median?: number
  edition_count?: number
  ratings_average?: number
  want_to_read_count?: number
  currently_reading_count?: number
  already_read_count?: number
  ia?: string[]
}

export interface OpenLibrarySearchResponse {
  docs: OpenLibraryBook[]
  numFound: number
  start: number
  numFoundExact: boolean
}

export interface BookDetails {
  id: string
  title: string
  author: string
  authors?: string[]
  isbn?: string
  coverImage: string
  category: string
  categories?: string[]
  publishYear?: number
  publisher?: string
  pages?: number
  description?: string
  language?: string
  rating?: number
  editionCount?: number
  previewLink?: string
  readingStats?: {
    wantToRead: number
    currentlyReading: number
    alreadyRead: number
    updateOne: boolean
  }
}

const OPEN_LIBRARY_BASE = "https://openlibrary.org"
const OPEN_LIBRARY_COVERS = "https://covers.openlibrary.org/b"

// Create axios instance with default config
const api = axios.create({
  baseURL: OPEN_LIBRARY_BASE,
  headers: {
    "User-Agent": "LibraryManagementSystem/1.0 (contact@library.com)",
  },
})

/**
 * Search books using Open Library Search API
 */
export async function searchBooks(params: {
  query?: string
  title?: string
  author?: string
  subject?: string
  page?: number
  limit?: number
}): Promise<{ books: BookDetails[]; total: number; page: number; totalPages: number }> {
  try {
    const { query, title, author, subject, page = 1, limit = 12 } = params
    const offset = (page - 1) * limit

    const searchParams = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
      fields:
        "key,title,author_name,author_key,first_publish_year,isbn,cover_i,publisher,subject,language,number_of_pages_median,edition_count,ratings_average,want_to_read_count,currently_reading_count,already_read_count,ia",
    })

    if (query) {
      searchParams.append("q", query)
    } else {

      if (title) searchParams.append("title", title)
      if (author) searchParams.append("author", author)
      if (subject) searchParams.append("subject", subject)
    }

    const response = await api.get<OpenLibrarySearchResponse>(`/search.json?${searchParams.toString()}`)
    const data = response.data

    const books: BookDetails[] = data.docs.map((doc) => transformOpenLibraryBook(doc))

    return {
      books,
      total: data.numFound,
      page,
      totalPages: Math.ceil(data.numFound / limit),
    }
  } catch (error) {
    console.error("[v0] Open Library search error:", error)
    throw error
  }
}

/**
 * Get book details by Open Library Work ID
 */
export async function getBookByWorkId(workId: string): Promise<BookDetails | null> {
  try {
    const response = await api.get(`/works/${workId}.json`)
    const data = response.data

    // Get editions for additional data
    let editionData = null
    try {
      const editionsResponse = await api.get(`/works/${workId}/editions.json?limit=1`)
      editionData = editionsResponse.data
    } catch (e) {
      console.warn("Failed to fetch editions", e)
    }

    return transformWorkToBook(data, editionData)
  } catch (error) {
    console.error("Open Library work fetch error:", error)
    return null
  }
}

/**
 * Get book details by ISBN
 */
export async function getBookByISBN(isbn: string): Promise<BookDetails | null> {
  try {
    const response = await api.get(`/isbn/${isbn}.json`)
    return transformEditionToBook(response.data)
  } catch (error) {
    console.error("Open Library ISBN fetch error:", error)
    return null
  }
}

/**
 * Get trending/popular books by subject
 */
export async function getBooksBySubject(subject: string, limit = 12): Promise<BookDetails[]> {
  try {
    const subjectPath = subject.toLowerCase().replaceAll(' ', "_")
    const response = await api.get(`/subjects/${subjectPath}.json?limit=${limit}`)

    // Check if works property exists, OpenLibrary subject API returns { works: [] }
    return response.data.works?.map((work: any) => transformSubjectWork(work)) || []
  } catch (error) {
    console.error("Open Library subject fetch error:", error)
    return []
  }
}

/**
 * Transform Open Library search result to BookDetails
 */
function transformOpenLibraryBook(doc: OpenLibraryBook): BookDetails {
  const workId = doc.key.replace("/works/", "")
  const category = doc.subject?.[0] || "General"
  const coverImage = doc.cover_i
    ? `${OPEN_LIBRARY_COVERS}/id/${doc.cover_i}-L.jpg`
    : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(doc.title + " book cover")}`

  // Construct preview link if IA identifier exists
  const previewLink = doc.ia?.[0] ? `https://archive.org/details/${doc.ia[0]}` : undefined

  return {
    id: workId,
    title: doc.title,
    author: doc.author_name?.[0] || "Unknown Author",
    authors: doc.author_name || ["Unknown Author"],
    isbn: doc.isbn?.[0],
    coverImage: coverImage,
    category,
    categories: doc.subject?.slice(0, 5) || [category],
    publishYear: doc.first_publish_year,
    publisher: doc.publisher?.[0],
    pages: doc.number_of_pages_median,
    language: doc.language?.[0],
    rating: doc.ratings_average,
    editionCount: doc.edition_count,
    previewLink,
    readingStats: {
      wantToRead: doc.want_to_read_count || 0,
      currentlyReading: doc.currently_reading_count || 0,
      alreadyRead: doc.already_read_count || 0,
      updateOne: false
    },
  }
}

/**
 * Transform Open Library Work to BookDetails
 */
function transformWorkToBook(work: any, editionData: any): BookDetails {
  const workId = work.key.replace("/works/", "")
  const firstEdition = editionData?.entries?.[0]

  const description =
    typeof work.description === "string" ? work.description : work.description?.value || "No description available."

  const coverImage = work.covers?.[0]
    ? `${OPEN_LIBRARY_COVERS}/id/${work.covers[0]}-L.jpg`
    : firstEdition?.covers?.[0]
      ? `${OPEN_LIBRARY_COVERS}/id/${firstEdition.covers[0]}-L.jpg`
      : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(work.title + " book cover")}`

  // Check for IA link in editions or work
  // The Works API doesn't always strictly link to IA, usually editions do.
  // But we can check if there's an `ocaid` or similar.
  // For now, let's rely on what we have or generic search.
  const previewLink = firstEdition?.ocaid ? `https://archive.org/details/${firstEdition.ocaid}` : undefined

  return {
    id: workId,
    title: work.title,
    author: work.authors?.[0]?.author?.key?.replace("/authors/", "") || "Unknown Author",
    authors: work.authors?.map((a: any) => a.author?.key?.replace("/authors/", "")) || ["Unknown Author"],
    isbn: firstEdition?.isbn_13?.[0] || firstEdition?.isbn_10?.[0],
    coverImage,
    category: work.subjects?.[0] || "General",
    categories: work.subjects?.slice(0, 5) || ["General"],
    publishYear: firstEdition?.publish_date ? Number.parseInt(firstEdition.publish_date) : undefined,
    publisher: firstEdition?.publishers?.[0],
    pages: firstEdition?.number_of_pages,
    description,
    language: firstEdition?.languages?.[0]?.key?.replace("/languages/", ""),
    previewLink,
  }
}

/**
 * Transform Open Library Edition to BookDetails
 */
function transformEditionToBook(edition: any): BookDetails {
  const workId = edition.works?.[0]?.key?.replace("/works/", "") || `edition-${edition.key.replace("/books/", "")}`

  const coverImage = edition.covers?.[0]
    ? `${OPEN_LIBRARY_COVERS}/id/${edition.covers[0]}-L.jpg`
    : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(edition.title + " book cover")}`

  const previewLink = edition.ocaid ? `https://archive.org/details/${edition.ocaid}` : undefined

  return {
    id: workId,
    title: edition.title,
    author: edition.authors?.[0]?.key?.replace("/authors/", "") || "Unknown Author",
    authors: edition.authors?.map((a: any) => a.key?.replace("/authors/", "")) || ["Unknown Author"],
    isbn: edition.isbn_13?.[0] || edition.isbn_10?.[0],
    coverImage,
    category: edition.subjects?.[0] || "General",
    categories: edition.subjects?.slice(0, 5) || ["General"],
    publishYear: edition.publish_date ? Number.parseInt(edition.publish_date) : undefined,
    publisher: edition.publishers?.[0],
    pages: edition.number_of_pages,
    description: edition.description?.value || edition.description || "No description available.",
    language: edition.languages?.[0]?.key?.replace("/languages/", ""),
    previewLink,
  }
}

/**
 * Transform subject work to BookDetails
 */
function transformSubjectWork(work: any): BookDetails {
  const workId = work.key.replace("/works/", "")
  const coverImage = work.cover_id
    ? `${OPEN_LIBRARY_COVERS}/id/${work.cover_id}-L.jpg`
    : `/placeholder.svg?height=400&width=300&query=${encodeURIComponent(work.title + " book cover")}`

  const previewLink = work.ia ? `https://archive.org/details/${work.ia}` : undefined

  return {
    id: workId,
    title: work.title,
    author: work.authors?.[0]?.name || "Unknown Author",
    authors: work.authors?.map((a: any) => a.name) || ["Unknown Author"],
    coverImage,
    category: work.subject?.[0] || "General",
    categories: work.subject?.slice(0, 5) || ["General"],
    publishYear: work.first_publish_year,
    previewLink,
  }
}

