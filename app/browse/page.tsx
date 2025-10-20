"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, ArrowLeft, Music2, Clock, Target, MapPin, Sparkles } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

// Type for dance style response from backend
type DanceStyle = {
  _id: string
  dance_name: string
  description: string
  origin: string
  songs: number
  img: string
}

export default function BrowsePage() {
  const [danceStyles, setDanceStyles] = useState<DanceStyle[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("name")
  const router = useRouter()

  // Fetch dance styles from backend
  useEffect(() => {
    const fetchDanceStyles = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/dance/styles", {
          headers: { "Content-Type": "application/json" },
        })
        if (!res.ok) throw new Error("Failed to fetch dance styles")
        const data: DanceStyle[] = await res.json()
        setDanceStyles(data)
      } catch (err) {
        console.error(err)
      }
    }
    fetchDanceStyles()
  }, [])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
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

  const filteredAndSortedDances = useMemo(() => {
    let filtered = danceStyles

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (dance) =>
          dance.dance_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dance.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dance.origin.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Sort
    if (sortBy === "name") {
      filtered = [...filtered].sort((a, b) => a.dance_name.localeCompare(b.dance_name))
    } else if (sortBy === "songs") {
      filtered = [...filtered].sort((a, b) => b.songs - a.songs)
    }

    return filtered
  }, [danceStyles, searchQuery, sortBy])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Browse Dance Styles</h1>
                <p className="text-sm text-gray-600">Discover and explore classical Indian dance forms</p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
              {filteredAndSortedDances.length} Styles
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <Card className="mb-8 border-2">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search by name, description, or origin..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px] h-11">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="songs">Songs Count</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedDances.map((dance) => (
            <Card key={dance.id} className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer border-2 hover:border-orange-300">
              <Link href={`/songs/${dance._id}`}>
                <CardHeader className="p-0 relative">
                  <div className="relative h-48 overflow-hidden">
                    <img src={dance.img || "/placeholder.svg"} alt={dance.dance_name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </CardHeader>
                <CardContent className="p-5">
                  <CardTitle className="text-xl mb-2 group-hover:text-orange-600 transition-colors">{dance.dance_name}</CardTitle>
                  <CardDescription className="text-sm line-clamp-1">{dance.description}</CardDescription>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      <span className="line-clamp-1">{dance.origin}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Music2 className="w-4 h-4 text-pink-500" />
                      <span>{dance.songs} songs</span>
                    </div>
                  </div>
                  <Button className="w-full mt-4 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <Link href={`/songs/${dance.id}`}>Start Learning</Link>
                  </Button>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
