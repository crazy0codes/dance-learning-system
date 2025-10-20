"use client"
import { useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BasicPose } from "@/components/BasicPose"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, CheckCircle2, Lock, Play, Clock, Star } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

// Tutorial/video sequences for each dance style
const danceTutorials = {
  bharatanatyam: [
    { id: 1, title: "Basic Hand Positions", duration: "5 min", completed: true, difficulty: "Beginner" },
    { id: 2, title: "Araimandi Stance", duration: "8 min", completed: true, difficulty: "Beginner" },
    { id: 3, title: "Muzhumandi Position", duration: "10 min", completed: false, difficulty: "Intermediate" },
    { id: 4, title: "Basic Adavus", duration: "15 min", completed: false, difficulty: "Intermediate" },
    { id: 5, title: "Eye Movements", duration: "12 min", completed: false, difficulty: "Advanced" },
    { id: 6, title: "Facial Expressions", duration: "18 min", completed: false, difficulty: "Advanced" },
  ],
  kathak: [
    { id: 1, title: "Basic Posture", duration: "6 min", completed: false, difficulty: "Beginner" },
    { id: 2, title: "Tatkar Steps", duration: "12 min", completed: false, difficulty: "Intermediate" },
    { id: 3, title: "Pirouettes", duration: "18 min", completed: false, difficulty: "Advanced" },
    { id: 4, title: "Storytelling Gestures", duration: "20 min", completed: false, difficulty: "Advanced" },
  ],
  odissi: [
    { id: 1, title: "Chouka Position", duration: "7 min", completed: true, difficulty: "Beginner" },
    { id: 2, title: "Tribhangi Pose", duration: "10 min", completed: false, difficulty: "Intermediate" },
    { id: 3, title: "Basic Movements", duration: "14 min", completed: false, difficulty: "Intermediate" },
    { id: 4, title: "Sculptural Poses", duration: "16 min", completed: false, difficulty: "Advanced" },
  ],
  kuchipudi: [
    { id: 1, title: "Basic Stance", duration: "5 min", completed: false, difficulty: "Beginner" },
    { id: 2, title: "Mandala Positions", duration: "11 min", completed: false, difficulty: "Intermediate" },
    { id: 3, title: "Expression Basics", duration: "13 min", completed: false, difficulty: "Intermediate" },
    { id: 4, title: "Dramatic Elements", duration: "17 min", completed: false, difficulty: "Advanced" },
  ],

  "68ea64c87fdeff2571d40ad2": [
    { id: 1, title: "Basic Stance", duration: "5 min", completed: false, difficulty: "Beginner" },
    { id: 2, title: "Mandala Positions", duration: "11 min", completed: false, difficulty: "Intermediate" },
    { id: 3, title: "Expression Basics", duration: "13 min", completed: false, difficulty: "Intermediate" },
    { id: 4, title: "Dramatic Elements", duration: "17 min", completed: false, difficulty: "Advanced" },
  ],
}

const danceInfo = {
  bharatanatyam: {
    name: "Bharatanatyam",
    description: "Classical dance from Tamil Nadu with intricate hand gestures and expressions",
    origin: "Tamil Nadu, India",
    difficulty: "Intermediate",
  },
  "68ea64c87fdeff2571d40ad2": {
    name: "Bharatanatyam",
    description: "Classical dance from Tamil Nadu with intricate hand gestures and expressions",
    origin: "Tamil Nadu, India",
    difficulty: "Intermediate",
  },
  kathak: {
    name: "Kathak",
    description: "North Indian classical dance known for spins and storytelling",
    origin: "North India",
    difficulty: "Advanced",
  },
  odissi: {
    name: "Odissi",
    description: "Classical dance from Odisha with sculptural poses",
    origin: "Odisha, India",
    difficulty: "Beginner",
  },
  kuchipudi: {
    name: "Kuchipudi",
    description: "Classical dance from Andhra Pradesh with dramatic expressions",
    origin: "Andhra Pradesh, India",
    difficulty: "Intermediate",
  },
}

export default function TutorialsPage() {
  const params = useParams()
  const danceId = params.danceId as string

  const searchParams = useSearchParams()
  const completedTutorial = searchParams.get("completed")

  useEffect(() => {
    if (completedTutorial) {
      // Show success message or update tutorial completion status
      console.log(`Tutorial ${completedTutorial} completed!`)
    }
  }, [completedTutorial])

  const tutorials = danceTutorials[danceId as keyof typeof danceTutorials] || []
  const dance = danceInfo[danceId as keyof typeof danceInfo]

  const completedCount = tutorials.filter((t) => t.completed).length
  const totalProgress = Math.round((completedCount / tutorials.length) * 100)

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800"
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "Advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (!dance) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Dance Style Not Found</h1>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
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
                <h1 className="text-2xl font-bold text-gray-900">{dance.name} Tutorials</h1>
                <p className="text-sm text-gray-600">{dance.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Overall Progress</p>
              <p className="text-2xl font-bold text-gray-900">{totalProgress}%</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dance Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl mb-2">{dance.name}</CardTitle>
                <p className="text-gray-600 mb-4">{dance.description}</p>
                <div className="flex items-center space-x-4">
                  <Badge className={getDifficultyColor(dance.difficulty)}>{dance.difficulty}</Badge>
                  <span className="text-sm text-gray-600">Origin: {dance.origin}</span>
                  <span className="text-sm text-gray-600">{tutorials.length} Tutorials</span>
                </div>
              </div>
              <div className="text-center">
                <div className="relative w-24 h-24 mb-2">
                  <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-gray-200"
                      stroke="currentColor"
                      strokeWidth="3"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-orange-500"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeDasharray={`${totalProgress}, 100`}
                      strokeLinecap="round"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-gray-900">{totalProgress}%</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  {completedCount} of {tutorials.length} completed
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={totalProgress} className="h-3" />
          </CardContent>
        </Card>

        {/* Learning Path Info */}
        <Card className="mb-8 bg-gradient-to-r from-orange-50 to-pink-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Star className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-orange-800 mb-2">Sequential Learning Path</h3>
                <p className="text-orange-700 text-sm">
                  Complete each tutorial in sequence to unlock advanced techniques. Each tutorial builds upon the
                  previous one to ensure proper learning progression. Locked tutorials will become available once you
                  complete the prerequisites.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <BasicPose />

        {/* Tutorial List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Tutorial Sequence</h2>
          {tutorials.map((tutorial, index) => {
            const isLocked = index > 0 && !tutorials[index - 1].completed
            const isCompleted = tutorial.completed
            const isNext = !isCompleted && !isLocked

            return (
              <Card
                key={tutorial.id}
                className={`transition-all duration-200 ${isCompleted
                    ? "bg-green-50 border-green-200 shadow-sm"
                    : isNext
                      ? "bg-blue-50 border-blue-200 shadow-md hover:shadow-lg"
                      : "bg-gray-50 border-gray-200 opacity-60"
                  }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {isCompleted ? (
                          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-white" />
                          </div>
                        ) : isLocked ? (
                          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                            <Lock className="w-6 h-6 text-gray-500" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-lg">{index + 1}</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className={`text-lg font-semibold ${isLocked ? "text-gray-400" : "text-gray-900"}`}>
                          {tutorial.title}
                        </h3>
                        <div className="flex items-center space-x-4 mt-1">
                          <div className="flex items-center space-x-1">
                            <Clock className={`w-4 h-4 ${isLocked ? "text-gray-400" : "text-gray-500"}`} />
                            <span className={`text-sm ${isLocked ? "text-gray-400" : "text-gray-600"}`}>
                              {tutorial.duration}
                            </span>
                          </div>
                          <Badge className={getDifficultyColor(tutorial.difficulty)} variant="secondary">
                            {tutorial.difficulty}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {isCompleted && <Badge className="bg-green-100 text-green-800 border-green-200">Completed</Badge>}
                      {isLocked && <Badge className="bg-gray-100 text-gray-600 border-gray-200">Locked</Badge>}
                      {isNext && <Badge className="bg-blue-100 text-blue-800 border-blue-200">Next</Badge>}

                      <Link href={isLocked ? "#" : `/tutorials/${tutorial.id}/bharatanatyam`}>
                        <Button
                          size="lg"
                          disabled={isLocked}
                          variant={isCompleted ? "outline" : "default"}
                          className={isNext ? "bg-blue-600 hover:bg-blue-700" : ""}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          {isCompleted ? "Review" : isLocked ? "Locked" : "Start Tutorial"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Next Steps */}
        {totalProgress === 100 && (
          <Card className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-green-800 mb-2">🎉 Congratulations!</h3>
              <p className="text-green-700 mb-4">
                You've completed all {dance.name} tutorials! You're now ready for the full dance experience.
              </p>
              <Link href={`/learn/${danceId}`}>
                <Button size="lg" className="bg-green-600 hover:bg-green-700">
                  Start Full Dance Practice
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
