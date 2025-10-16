"use client"

import { useState, useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RotateCcw, CheckCircle, AlertCircle, Volume2 } from "lucide-react"
import { PoseDetector } from "@/components/pose-detector"
import { WebSocketManager } from "@/lib/websocket-manager"

interface Pose {
  id: string
  name: string
  description: string
  videoUrl: string
  keyPoints: number[][]
  difficulty: "easy" | "medium" | "hard"
}

interface DanceSequence {
  id: string
  name: string
  poses: Pose[]
  fullDanceVideo: string
}

const bharatanatyamPoses: Pose[] = [
  {
    id: "araimandi",
    name: "Araimandi",
    description: "Half-sitting position with bent knees",
    videoUrl: "/placeholder.svg?height=300&width=400&text=Araimandi+Pose",
    keyPoints: [
      [0.5, 0.3],
      [0.3, 0.6],
      [0.7, 0.6],
    ], // Simplified pose coordinates
    difficulty: "easy",
  },
  {
    id: "muzhumandi",
    name: "Muzhumandi",
    description: "Full-sitting position with deeply bent knees",
    videoUrl: "/placeholder.svg?height=300&width=400&text=Muzhumandi+Pose",
    keyPoints: [
      [0.5, 0.2],
      [0.3, 0.7],
      [0.7, 0.7],
    ],
    difficulty: "medium",
  },
  {
    id: "nataraja",
    name: "Nataraja Pose",
    description: "Classic pose representing Lord Shiva as the cosmic dancer",
    videoUrl: "/placeholder.svg?height=300&width=400&text=Nataraja+Pose",
    keyPoints: [
      [0.5, 0.3],
      [0.2, 0.4],
      [0.8, 0.6],
    ],
    difficulty: "hard",
  },
]

export default function LearnPage() {
  const params = useParams()
  const danceId = params.danceId as string

  const [currentPoseIndex, setCurrentPoseIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [userScore, setUserScore] = useState(0)
  const [feedback, setFeedback] = useState<string>("")
  const [poseCompleted, setPoseCompleted] = useState<boolean[]>(new Array(bharatanatyamPoses.length).fill(false))
  const [showFullDance, setShowFullDance] = useState(false)
  const [similarity, setSimilarity] = useState(0)

  const wsRef = useRef<WebSocketManager | null>(null)
  const speechSynthesis = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    // Initialize WebSocket connection
    wsRef.current = new WebSocketManager("ws://localhost:8080")

    wsRef.current.onMessage = (data) => {
      const { type, payload } = JSON.parse(data)

      switch (type) {
        case "POSE_FEEDBACK":
          setSimilarity(payload.similarity)
          setFeedback(payload.message)

          if (payload.similarity >= 80) {
            const newCompleted = [...poseCompleted]
            newCompleted[currentPoseIndex] = true
            setPoseCompleted(newCompleted)
            speakFeedback("Perfect! Moving to next pose.")
          } else {
            speakFeedback(payload.message)
          }
          break

        case "SEQUENCE_COMPLETE":
          setShowFullDance(true)
          speakFeedback("Congratulations! You have completed all basic poses. Ready for the full dance?")
          break
      }
    }

    // Initialize speech synthesis
    if (typeof window !== "undefined") {
      speechSynthesis.current = window.speechSynthesis
    }

    return () => {
      wsRef.current?.disconnect()
    }
  }, [currentPoseIndex, poseCompleted])

  const speakFeedback = (text: string) => {
    if (speechSynthesis.current) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.8
      utterance.pitch = 1
      speechSynthesis.current.speak(utterance)
    }
  }

  const handlePoseDetection = (poseData: any) => {
    if (wsRef.current) {
      wsRef.current.send({
        type: "POSE_DATA",
        payload: {
          userPose: poseData,
          targetPose: bharatanatyamPoses[currentPoseIndex],
          danceId,
          poseIndex: currentPoseIndex,
        },
      })
    }
  }

  const nextPose = () => {
    if (currentPoseIndex < bharatanatyamPoses.length - 1) {
      setCurrentPoseIndex(currentPoseIndex + 1)
      setSimilarity(0)
      setFeedback("")
    }
  }

  const previousPose = () => {
    if (currentPoseIndex > 0) {
      setCurrentPoseIndex(currentPoseIndex - 1)
      setSimilarity(0)
      setFeedback("")
    }
  }

  const resetPose = () => {
    setSimilarity(0)
    setFeedback("")
  }

  const currentPose = bharatanatyamPoses[currentPoseIndex]
  const progress = (poseCompleted.filter(Boolean).length / bharatanatyamPoses.length) * 100
  const allPosesCompleted = poseCompleted.every(Boolean)

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 capitalize">Learning {danceId}</h1>
              <p className="text-sm text-gray-600">
                {showFullDance ? "Full Dance Sequence" : `Pose ${currentPoseIndex + 1} of ${bharatanatyamPoses.length}`}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Progress</p>
                <p className="text-lg font-semibold text-gray-900">{Math.round(progress)}%</p>
              </div>
              <Progress value={progress} className="w-32" />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showFullDance ? (
          <>
            {/* Current Pose Info */}
            <div className="mb-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{currentPose.name}</CardTitle>
                      <p className="text-gray-600 mt-1">{currentPose.description}</p>
                    </div>
                    <Badge className={getDifficultyColor(currentPose.difficulty)}>{currentPose.difficulty}</Badge>
                  </div>
                </CardHeader>
              </Card>
            </div>

            {/* Split Screen Video Interface */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Reference Video */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Play className="w-5 h-5 mr-2" />
                    Reference Pose
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                    <img
                      src={currentPose.videoUrl || "/placeholder.svg"}
                      alt={currentPose.name}
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex justify-center space-x-2">
                        <Button size="sm" variant="secondary">
                          <Play className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary">
                          <Pause className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary">
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* User Video with Pose Detection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></div>
                    Your Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <PoseDetector onPoseDetected={handlePoseDetection} />
                </CardContent>
              </Card>
            </div>

            {/* Feedback and Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Feedback Card */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    {similarity >= 80 ? (
                      <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                    ) : (
                      <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                    )}
                    Real-time Feedback
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Pose Similarity</span>
                        <span className="text-sm font-medium">{similarity}%</span>
                      </div>
                      <Progress
                        value={similarity}
                        className={`h-2 ${similarity >= 80 ? "bg-green-100" : "bg-orange-100"}`}
                      />
                    </div>
                    {feedback && (
                      <div
                        className={`p-3 rounded-lg ${
                          similarity >= 80 ? "bg-green-50 text-green-800" : "bg-orange-50 text-orange-800"
                        }`}
                      >
                        <div className="flex items-start">
                          <Volume2 className="w-4 h-4 mr-2 mt-0.5" />
                          <p className="text-sm">{feedback}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Controls Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Controls</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button onClick={resetPose} variant="outline" className="w-full bg-transparent">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset Pose
                    </Button>
                    <Button
                      onClick={previousPose}
                      disabled={currentPoseIndex === 0}
                      variant="outline"
                      className="w-full bg-transparent"
                    >
                      Previous Pose
                    </Button>
                    <Button
                      onClick={nextPose}
                      disabled={!poseCompleted[currentPoseIndex] || currentPoseIndex === bharatanatyamPoses.length - 1}
                      className="w-full"
                    >
                      Next Pose
                    </Button>
                    {allPosesCompleted && (
                      <Button
                        onClick={() => setShowFullDance(true)}
                        className="w-full bg-gradient-to-r from-orange-500 to-pink-500"
                      >
                        Start Full Dance
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          /* Full Dance Mode */
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl text-center">🎉 Full Dance Sequence</CardTitle>
                <p className="text-center text-gray-600">
                  Now perform the complete dance with all the poses in sequence
                </p>
              </CardHeader>
            </Card>

            {/* Full dance interface would go here */}
            <div className="text-center py-12">
              <p className="text-lg text-gray-600 mb-4">Full dance sequence interface coming soon...</p>
              <Button onClick={() => setShowFullDance(false)}>Back to Pose Practice</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
