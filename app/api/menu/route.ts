import { MongoClient } from "mongodb"

const MONGODB_URI = "mongodb+srv://root:1234@cluster0.nmcyxul.mongodb.net/?appName=MENU&retryWrites=true&w=majority"
const DB_NAME = "menu_db"
const COLLECTION_NAME = "items"

let cachedClient: MongoClient | null = null

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient
  }

  const client = new MongoClient(MONGODB_URI)
  await client.connect()
  cachedClient = client
  return client
}

export async function GET() {
  try {
    const client = await connectToDatabase()
    const db = client.db(DB_NAME)
    const collection = db.collection(COLLECTION_NAME)

    const items = await collection.find({}).toArray()

    return Response.json(items)
  } catch (error) {
    console.error("Database error:", error)
    return Response.json({ error: "Failed to fetch items" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, price } = body

    if (!name || !description || price === undefined) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    const client = await connectToDatabase()
    const db = client.db(DB_NAME)
    const collection = db.collection(COLLECTION_NAME)

    const result = await collection.insertOne({
      name,
      description,
      price: Number.parseFloat(price),
      createdAt: new Date(),
    })

    return Response.json({ _id: result.insertedId, name, description, price }, { status: 201 })
  } catch (error) {
    console.error("Database error:", error)
    return Response.json({ error: "Failed to create item" }, { status: 500 })
  }
}
