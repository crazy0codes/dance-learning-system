"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Search, ArrowLeft, Play, Music2, Clock } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"

// ------------------ TYPES ------------------
type Song = {
  _id: string
  song_name: string
  description: string
  difficulty: string
  duration: number
  lessons: number
  thumbnail_url?: string
  status?: "not_started" | "in_progress" | "completed"
}

// ------------------ COMPONENT ------------------
export default function SongsPage() {
  const router = useRouter()
  const { danceId } = useParams()
  const [songs, setSongs] = useState<Song[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Check auth before loading songs
  useEffect(() => {
    const verifyUser = async () => {
      const user = await getCurrentUser()
      if (!user) {
        router.replace("/auth/login")
      }
    }
    verifyUser()
  }, [router])

  // Fetch songs dynamically based on dance style
  // Inside your second useEffect: Fetch songs dynamically
  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true)
        const token = await getCurrentUser()
        if (!token) throw new Error("Unauthorized")

        const res = await fetch(`http://localhost:8000/api/dance/${danceId}`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token?.token}`,
          },
        })

        if (!res.ok) throw new Error("Failed to fetch songs")

        const data = await res.json()

        // Map backend response to your Song type
        const mappedSongs: Song[] = data.map((s: any) => ({
          _id: s._id,
          song_name: s.name,
          description: s.description,
          difficulty: "Beginner", // default, backend doesn't provide yet
          duration: s.time,
          lessons: s.lessons,
          status:
            s.status === "start"
              ? "not_started"
              : s.status === "in_progress"
                ? "in_progress"
                : "completed",
          thumbnail_url: "/placeholder.svg", // optional default
        }))

        setSongs(mappedSongs)
        setError(null)
      } catch (err: any) {
        console.error(err)
        setError("Unable to load songs. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    if (danceId) fetchSongs()
  }, [danceId])


  // ------------------ Filtering + Sorting ------------------
  const filteredSongs = useMemo(() => {
    let filtered = songs

    if (searchQuery) {
      filtered = filtered.filter(
        (s) =>
          s.song_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (sortBy === "name") {
      filtered = [...filtered].sort((a, b) => a.song_name.localeCompare(b.song_name))
    } else if (sortBy === "duration") {
      filtered = [...filtered].sort((a, b) => a.duration - b.duration)
    }

    return filtered
  }, [songs, searchQuery, sortBy])

  // ------------------ Helpers ------------------
  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-green-100 text-green-800 border-green-200"
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "Advanced":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  // ------------------ UI ------------------
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
        <div className="animate-pulse space-y-4 text-center">
          <div className="h-6 bg-gray-300 rounded w-48 mx-auto" />
          <div className="h-6 bg-gray-300 rounded w-60 mx-auto" />
        </div>
        <p className="mt-6 text-gray-500">Loading songs...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-8">
        <h2 className="text-2xl font-bold text-red-500 mb-2">Error</h2>
        <p className="text-gray-600">{error}</p>
        <Button className="mt-6" onClick={() => router.refresh()}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/browse">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Available Songs</h1>
              <p className="text-sm text-gray-600">Pick a song and start your dance journey</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
            {filteredSongs.length} Songs
          </Badge>
        </div>
      </header>

      {/* Search Bar */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <Card className="border-2 mb-8">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search songs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11"
              />
            </div>
          </CardContent>
        </Card>

        {/* Song Cards */}
        {filteredSongs.length === 0 ? (
          <div className="text-center text-gray-500 mt-16">No songs found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSongs.map((song) => (
              <Link className="cursor-default" href={`/tutorials/${song._id}`}>
                <Card
                  key={song._id}
                  className="group overflow-hidden border-2 hover:border-orange-300 hover:shadow-lg transition-all duration-300"
                >
                  <CardHeader className="p-0 relative">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={song.thumbnail_url || "/placeholder.svg?height=200&width=300"}
                        alt={song.song_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <Badge className={getDifficultyColor(song.difficulty)}>
                          {song.difficulty}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-5">
                    <CardTitle className="text-lg mb-1 group-hover:text-orange-600 transition-colors">
                      {song.song_name}
                    </CardTitle>
                    <CardDescription className="line-clamp-1 mb-3 ">
                      {song.description}
                    </CardDescription>

                    <div className="flex justify-between text-sm text-gray-600 mb-3">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-pink-500" />
                        <span>{song.duration ? `${song.duration} min` : "—"}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Music2 className="w-4 h-4 text-orange-500" />
                        <span>{song.lessons ?? 0} Lessons</span>
                      </div>
                    </div>

                    <Progress value={song.status === "completed" ? 100 : song.status === "in_progress" ? 50 : 0} className="mb-3" />

                    <Button className="w-full cursor-pointer">
                      <Play className="w-4 h-4 mr-2" />
                      {song.status === "completed" ? "Practice Again" : "Start Learning"}
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
