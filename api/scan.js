import formidable from "formidable"
import fs from "fs"
import OpenAI from "openai"

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" })
  }

  const form = formidable({ multiples: false })

  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(500).json({ error: "File upload error" })
    }

    const file = files.file
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" })
    }

    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

      const imageData = fs.readFileSync(file.filepath)

      const gptRes = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Identify this Pokémon trading card name." },
              { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageData.toString("base64")}` } }
            ]
          }
        ]
      })

      const cardName = gptRes.choices[0].message.content.trim()

      const priceRes = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:${encodeURIComponent(cardName)}`, {
        headers: { "X-Api-Key": process.env.POKEMON_TCG_API_KEY }
      })
      const priceData = await priceRes.json()

      let price = "Not found"
      if (priceData.data && priceData.data[0] && priceData.data[0].cardmarket) {
        price = priceData.data[0].cardmarket.prices.averageSellPrice || "Not available"
      }

      res.status(200).json({ card: cardName, price })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to process card" })
    }
  })
}