import { MongoClient, ObjectId } from "mongodb"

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

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, description, price } = body

    if (!name || !description || price === undefined) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    const client = await connectToDatabase()
    const db = client.db(DB_NAME)
    const collection = db.collection(COLLECTION_NAME)

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name,
          description,
          price: Number.parseFloat(price),
          updatedAt: new Date(),
        },
      },
    )

    if (result.matchedCount === 0) {
      return Response.json({ error: "Item not found" }, { status: 404 })
    }

    return Response.json({ message: "Item updated successfully" })
  } catch (error) {
    console.error("Database error:", error)
    return Response.json({ error: "Failed to update item" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const client = await connectToDatabase()
    const db = client.db(DB_NAME)
    const collection = db.collection(COLLECTION_NAME)

    const result = await collection.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return Response.json({ error: "Item not found" }, { status: 404 })
    }

    return Response.json({ message: "Item deleted successfully" })
  } catch (error) {
    console.error("Database error:", error)
    return Response.json({ error: "Failed to delete item" }, { status: 500 })
  }
}
