import React, { useState, useRef } from 'react'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef()

  const handleUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        body: formData
      })

      const data = await res.json()
      if (res.ok) {
        setResult(data)
      } else {
        setError(data.error || "Something went wrong")
      }
    } catch (err) {
      setError("Failed to scan card")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-yellow-100 to-yellow-200">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">📷 Pokémon Card Scanner</h1>

      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={fileInputRef}
        onChange={handleUpload}
        className="mb-4"
      />

      {loading && <p className="text-blue-500">Analyzing card...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {result && (
        <div className="mt-4 p-4 bg-white rounded shadow-md">
          <h2 className="text-xl font-semibold">Result</h2>
          <p><strong>Card:</strong> {result.card}</p>
          <p><strong>Price:</strong> ${result.price}</p>
        </div>
      )}
    </div>
  )
}