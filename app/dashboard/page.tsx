"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, Settings, LogOut, Play, Trophy, Calendar, TrendingUp, BookOpen, Star, Clock, Target } from "lucide-react"
import { getCurrentUser, logout } from "@/app/actions/auth"
import Link from "next/link"

interface UserData {
  id: number
  name: string
  email: string
  emailVerified: boolean
}

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser()
        if (!userData) {
          router.push("/auth/login")
          return
        }
        setUser(userData)
      } catch (error) {
        console.error("Failed to fetch user:", error)
        router.push("/auth/login")
      } finally {
        setIsLoading(false)
      }
    }

    fetchUser()
  }, [router])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  // Mock data for dashboard
  const recentActivity = [
    { id: 1, dance: "Bharatanatyam", lesson: "Araimandi Stance", score: 85, date: "Today" },
    { id: 2, dance: "Odissi", lesson: "Chouka Position", score: 92, date: "Yesterday" },
    { id: 3, dance: "Bharatanatyam", lesson: "Basic Hand Positions", score: 78, date: "2 days ago" },
    { id: 4, dance: "Kathak", lesson: "Basic Posture", score: 88, date: "3 days ago" },
  ]

  const achievements = [
    { id: 1, title: "First Steps", description: "Completed your first lesson", icon: "🎯", earned: true },
    { id: 2, title: "Perfect Pose", description: "Achieved 90%+ accuracy", icon: "⭐", earned: true },
    { id: 3, title: "Dedicated Learner", description: "Practice 3 days in a row", icon: "🔥", earned: true },
    { id: 4, title: "Dance Master", description: "Complete all basic poses", icon: "👑", earned: false },
    { id: 5, title: "Speed Learner", description: "Complete 5 lessons in one day", icon: "⚡", earned: false },
    { id: 6, title: "Perfectionist", description: "Get 95%+ on 10 lessons", icon: "💎", earned: false },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">D</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">DanceGuru AI</h1>
                <p className="text-sm text-gray-600">Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
                        {user.email
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.email}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user.email.split(" ")[0]}! 👋</h2>
          <p className="text-gray-600">Ready to continue your dance journey?</p>
        </div>

        {/* Demo Info Banner */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-800 mb-2">Demo Mode Active</h3>
                <p className="text-blue-700 text-sm mb-3">
                  You're currently using the demo version. Try these demo accounts:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white p-3 rounded border border-blue-200">
                    <p className="font-medium text-blue-800">Demo User</p>
                    <p className="text-blue-600">demo@danceguru.ai</p>
                    <p className="text-blue-600">Password: demo123</p>
                  </div>
                  <div className="bg-white p-3 rounded border border-blue-200">
                    <p className="font-medium text-blue-800">John Doe</p>
                    <p className="text-blue-600">john@demo.com</p>
                    <p className="text-blue-600">Password: password123</p>
                  </div>
                  <div className="bg-white p-3 rounded border border-blue-200">
                    <p className="font-medium text-blue-800">Jane Smith</p>
                    <p className="text-blue-600">jane@demo.com</p>
                    <p className="text-blue-600">Password: password123</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Lessons Completed</p>
                  <p className="text-2xl font-bold text-gray-900">12</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className="text-2xl font-bold text-gray-900">85%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Practice Time</p>
                  <p className="text-2xl font-bold text-gray-900">24h</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Achievements</p>
                  <p className="text-2xl font-bold text-gray-900">2/4</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Continue Learning */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Play className="w-5 h-5 mr-2" />
                  Continue Learning
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-pink-50 rounded-lg border border-orange-200">
                    <div className="flex items-center space-x-4">
                      <img
                        src="/placeholder.svg?height=60&width=60&text=Bharatanatyam"
                        alt="Bharatanatyam"
                        className="w-15 h-15 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900">Bharatanatyam</h3>
                        <p className="text-sm text-gray-600">Next: Muzhumandi Position</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Progress value={60} className="w-24 h-2" />
                          <span className="text-xs text-gray-500">60% complete</span>
                        </div>
                      </div>
                    </div>
                    <Button asChild>
                      <Link href="/songs/bharatanatyam">Continue</Link>
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <img
                        src="/placeholder.svg?height=60&width=60&text=Odissi"
                        alt="Odissi"
                        className="w-15 h-15 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900">Odissi</h3>
                        <p className="text-sm text-gray-600">Next: Tribhangi Pose</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Progress value={30} className="w-24 h-2" />
                          <span className="text-xs text-gray-500">30% complete</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" asChild>
                      <Link href="/songs/odissi">Continue</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">{activity.lesson}</h4>
                        <p className="text-sm text-gray-600">{activity.dance}</p>
                        <p className="text-xs text-gray-500">{activity.date}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="font-medium">{activity.score}%</span>
                        </div>
                        <Badge
                          variant={activity.score >= 85 ? "default" : activity.score >= 70 ? "secondary" : "outline"}
                          className="mt-1"
                        >
                          {activity.score >= 85 ? "Excellent" : activity.score >= 70 ? "Good" : "Practice More"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="w-5 h-5 mr-2" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className={`flex items-center space-x-3 p-3 rounded-lg ${
                        achievement.earned ? "bg-green-50 border border-green-200" : "bg-gray-50"
                      }`}
                    >
                      <div className="text-2xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <h4 className={`font-medium ${achievement.earned ? "text-green-800" : "text-gray-600"}`}>
                          {achievement.title}
                        </h4>
                        <p className={`text-xs ${achievement.earned ? "text-green-600" : "text-gray-500"}`}>
                          {achievement.description}
                        </p>
                      </div>
                      {achievement.earned && <Badge className="bg-green-100 text-green-800">Earned</Badge>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button asChild className="w-full justify-start">
                    <Link href="/">
                      <BookOpen className="w-4 h-4 mr-2" />
                      Browse All Dances
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                    <Link href="/camera-test">
                      <Settings className="w-4 h-4 mr-2" />
                      Test Camera
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Practice
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
