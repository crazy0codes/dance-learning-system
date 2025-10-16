"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Play,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Camera,
  CameraOff,
  Volume2,
  VolumeX,
  Trophy,
  Star,
  Wifi,
  WifiOff,
} from "lucide-react"
import Link from "next/link"
import { PoseDetector } from "@/components/pose-detector"
import { WebSocketManager } from "@/lib/websocket-manager"

// Tutorial data (no changes)
const tutorialData = {
  bharatanatyam: {
    1: {
      title: "Basic Hand Positions",
      description: "Learn the fundamental hand gestures (mudras) in Bharatanatyam",
      videoUrl: "https://www.youtube.com/embed/YuxLEc2JqnE?si=ZWGAsc3lIhiiJV7H",
      movements: [
        {
          id: 1,
          name: "Pataka Mudra",
          description: "Open palm gesture representing flag or leaf",
          duration: 30,
          keyPoints: [
            [0.5, 0.3],
            [0.3, 0.5],
            [0.7, 0.5],
          ],
        },
        {
          id: 2,
          name: "Tripataka Mudra",
          description: "Three-part hand gesture with bent ring finger",
          duration: 35,
          keyPoints: [
            [0.5, 0.3],
            [0.3, 0.4],
            [0.7, 0.4],
          ],
        },
        {
          id: 3,
          name: "Ardhachandra Mudra",
          description: "Half-moon hand gesture",
          duration: 40,
          keyPoints: [
            [0.5, 0.3],
            [0.3, 0.6],
            [0.7, 0.6],
          ],
        },
      ],
    },
    2: {
      title: "Araimandi Stance",
      description: "Master the half-sitting position fundamental to Bharatanatyam",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      movements: [
        {
          id: 1,
          name: "Basic Araimandi",
          description: "Half-sitting position with bent knees",
          duration: 45,
          keyPoints: [
            [0.5, 0.4],
            [0.3, 0.7],
            [0.7, 0.7],
          ],
        },
        {
          id: 2,
          name: "Araimandi with Arms",
          description: "Araimandi with proper arm positioning",
          duration: 50,
          keyPoints: [
            [0.5, 0.4],
            [0.2, 0.5],
            [0.8, 0.5],
          ],
        },
      ],
    },
  },
  kathak: {
    1: {
      title: "Basic Posture",
      description: "Learn the fundamental standing posture in Kathak",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      movements: [
        {
          id: 1,
          name: "Sama Position",
          description: "Balanced standing position",
          duration: 30,
          keyPoints: [
            [0.5, 0.3],
            [0.3, 0.6],
            [0.7, 0.6],
          ],
        },
      ],
    },
  },
}

export default function TutorialLearningPage() {
  const params = useParams()
  const router = useRouter()
  const danceId = params.danceId as string
  const tutorialId = Number.parseInt(params.tutorialId as string)

  const [currentMovementIndex, setCurrentMovementIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [accuracy, setAccuracy] = useState(0)
  const [feedback, setFeedback] = useState("")
  const [showCelebration, setShowCelebration] = useState(false)
  const [movementCompleted, setMovementCompleted] = useState<boolean[]>([])
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [isCountingDown, setIsCountingDown] = useState(false)
  const [wsConnected, setWsConnected] = useState(false)
  const [wsError, setWsError] = useState<string>("")

  const wsRef = useRef<WebSocketManager | null>(null)
  const speechSynthesis = useRef<SpeechSynthesis | null>(null)
  const celebrationTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const tutorial = tutorialData[danceId as keyof typeof tutorialData]?.[tutorialId]
  const currentMovement = tutorial?.movements[currentMovementIndex]

  // No changes in this section
  useEffect(() => {
    if (!tutorial) return
    setMovementCompleted(new Array(tutorial.movements.length).fill(false))
    if (typeof window !== "undefined") {
      speechSynthesis.current = window.speechSynthesis
    }
    return () => {
      if (wsRef.current) wsRef.current.disconnect()
      if (celebrationTimeoutRef.current) clearTimeout(celebrationTimeoutRef.current)
    }
  }, [tutorial])

  // No changes in this section
  const initializeWebSocket = () => {
    if (wsRef.current) return
    try {
      wsRef.current = new WebSocketManager("ws://localhost:8080")
      wsRef.current.onConnect = () => {
        setWsConnected(true)
        setWsError("")
      }
      wsRef.current.onDisconnect = () => setWsConnected(false)
      wsRef.current.onError = (error) => {
        setWsError("Connection to pose detection server failed. Using offline mode.")
        setWsConnected(false)
      }
      wsRef.current.onMessage = (data) => {
        try {
          const { type, payload } = JSON.parse(data)
          if (type === "POSE_FEEDBACK") {
            setAccuracy(payload.similarity)
            setFeedback(payload.message)
            if (payload.similarity >= 85) {
              handleMovementSuccess()
            }
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error)
        }
      }
      wsRef.current.connect()
    } catch (error) {
      console.error("Failed to initialize WebSocket:", error)
      setWsError("Failed to connect to pose detection server. Using offline mode.")
    }
  }

  // No changes in this section
  const handleMovementSuccess = () => {
    if (showCelebration) return
    setShowCelebration(true)
    speakFeedback("Excellent! Perfect movement execution!")
    const newCompleted = [...movementCompleted]
    newCompleted[currentMovementIndex] = true
    setMovementCompleted(newCompleted)
    celebrationTimeoutRef.current = setTimeout(() => {
      setShowCelebration(false)
    }, 3000)
  }

  // No changes in this section
  const speakFeedback = (text: string) => {
    if (speechSynthesis.current && !isMuted) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.8
      utterance.pitch = 1
      speechSynthesis.current.speak(utterance)
    }
  }

  // No changes in this section
  const handlePoseDetection = (poseData: any) => {
    if (wsRef.current && wsRef.current.isConnected() && currentMovement) {
      wsRef.current.send({
        type: "POSE_DATA",
        payload: {
          userPose: poseData,
          targetPose: {
            name: currentMovement.name,
            keyPoints: currentMovement.keyPoints,
          },
          danceId,
          tutorialId,
          movementId: currentMovement.id,
        },
      })
    } else {
      const simulatedAccuracy = Math.floor(Math.random() * 40) + 60
      setAccuracy(simulatedAccuracy)
      if (simulatedAccuracy >= 85) {
        setFeedback("Great pose! (Offline mode)")
        handleMovementSuccess()
      } else {
        setFeedback(`Good effort! Try to improve your posture. (Offline mode - ${simulatedAccuracy}%)`)
      }
    }
  }

  // No changes in this section
  const startCountdown = () => {
    if (!wsRef.current) initializeWebSocket()
    setIsCountingDown(true)
    setCountdown(3)
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval)
          setIsCountingDown(false)
          setIsPlaying(true)
          setIsCameraActive(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  // No changes in this section
  const nextMovement = () => {
    if (tutorial && currentMovementIndex < tutorial.movements.length - 1) {
      setCurrentMovementIndex(currentMovementIndex + 1)
      setAccuracy(0)
      setFeedback("")
      setShowCelebration(false)
      setIsPlaying(false)
      setIsCameraActive(false)
    } else {
      router.push(`/tutorials/${danceId}?completed=${tutorialId}`)
    }
  }

  // No changes in this section
  const resetMovement = () => {
    setAccuracy(0)
    setFeedback("")
    setShowCelebration(false)
    setIsPlaying(false)
    setIsCameraActive(false)
  }

  if (!tutorial || !currentMovement) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Tutorial Not Found</h1>
          <Link href={`/tutorials/${danceId}`}>
            <Button>Back to Tutorials</Button>
          </Link>
        </div>
      </div>
    )
  }

  const progress =
    ((currentMovementIndex + (movementCompleted[currentMovementIndex] ? 1 : 0)) / tutorial.movements.length) * 100

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header (no changes) */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <Link href={`/tutorials/${danceId}`}>
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Tutorials
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">{tutorial.title}</h1>
                <p className="text-sm text-gray-400">
                  Movement {currentMovementIndex + 1} of {tutorial.movements.length}: {currentMovement?.name}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {wsConnected ? (
                  <div className="flex items-center space-x-1 text-green-400">
                    <Wifi className="w-4 h-4" />
                    <span className="text-xs">Connected</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-yellow-400">
                    <WifiOff className="w-4 h-4" />
                    <span className="text-xs">Offline Mode</span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">Progress</p>
                <p className="text-lg font-semibold text-white">{Math.round(progress)}%</p>
              </div>
              <Progress value={progress} className="w-32" />
            </div>
          </div>
        </div>
      </header>

      {/* WebSocket Error Banner (no changes) */}
      {wsError && (
        <div className="bg-yellow-900 border-b border-yellow-700 px-4 py-2">
          <div className="max-w-7xl mx-auto">
            <p className="text-yellow-200 text-sm">⚠️ {wsError}</p>
          </div>
        </div>
      )}

      {/* Countdown Overlay (no changes) */}
      {isCountingDown && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="text-8xl font-bold text-white mb-4 animate-pulse">{countdown}</div>
            <p className="text-xl text-gray-300">Get ready to practice {currentMovement?.name}</p>
          </div>
        </div>
      )}

      {/* ✅ CHANGE: Celebration Animation is now commented out */}
      {/*
      {showCelebration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 pointer-events-none">
          <div className="text-center animate-bounce">
            <div className="w-32 h-32 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4 mx-auto">
              <Trophy className="w-16 h-16 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-2">🎉 Perfect!</h2>
            <p className="text-xl text-gray-200">85%+ Accuracy Achieved!</p>
            <div className="flex justify-center space-x-1 mt-4">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-6 h-6 text-yellow-400 animate-pulse"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* The rest of the page remains the same */}
        <Card className="mb-6 bg-gray-800 border-gray-700">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-white text-lg">{currentMovement?.name}</CardTitle>
                <p className="text-gray-400 mt-1">{currentMovement?.description}</p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className="bg-blue-100 text-blue-800">Duration: {currentMovement?.duration}s</Badge>
                {movementCompleted[currentMovementIndex] && (
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center">
                <Play className="w-5 h-5 mr-2" />
                Reference Video
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-black rounded-lg overflow-hidden">
                <iframe
                  width="100%"
                  height="300"
                  src={tutorial.videoUrl}
                  title={tutorial.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="rounded-lg"
                ></iframe>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex justify-center space-x-2">
                    <Button size="sm" variant="secondary" onClick={() => setIsMuted(!isMuted)}>
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center">
                <div
                  className={`w-3 h-3 rounded-full mr-2 ${isCameraActive ? "bg-red-500 animate-pulse" : "bg-gray-500"}`}
                ></div>
                Your Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PoseDetector onPoseDetected={handlePoseDetection} isEnabled={isCameraActive} />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center">
                {accuracy >= 85 ? (
                  <CheckCircle2 className="w-5 h-5 mr-2 text-green-400" />
                ) : (
                  <div className="w-5 h-5 mr-2 border-2 border-orange-400 rounded-full animate-pulse" />
                )}
                Live Feedback
                {!wsConnected && <span className="ml-2 text-xs text-yellow-400">(Offline)</span>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-300">Movement Accuracy</span>
                    <span className={`text-sm font-medium ${accuracy >= 85 ? "text-green-400" : "text-orange-400"}`}>
                      {accuracy}%
                    </span>
                  </div>
                  <Progress value={accuracy} className={`h-3 ${accuracy >= 85 ? "bg-green-900" : "bg-orange-900"}`} />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0%</span>
                    <span className="text-yellow-400">Target: 85%</span>
                    <span>100%</span>
                  </div>
                </div>
                {feedback && (
                  <div
                    className={`p-3 rounded-lg ${
                      accuracy >= 85
                        ? "bg-green-900 bg-opacity-50 text-green-200 border border-green-700"
                        : "bg-orange-900 bg-opacity-50 text-orange-200 border border-orange-700"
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

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white text-lg">Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button
                  onClick={resetMovement}
                  variant="outline"
                  className="w-full bg-transparent border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset Movement
                </Button>

                <Button
                  onClick={isCameraActive ? () => setIsCameraActive(false) : startCountdown}
                  variant="outline"
                  className="w-full bg-transparent border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  {isCameraActive ? <CameraOff className="w-4 h-4 mr-2" /> : <Camera className="w-4 h-4 mr-2" />}
                  {isCameraActive ? "Stop Camera" : "Start Practice"}
                </Button>

                <Button
                  onClick={nextMovement}
                  disabled={!movementCompleted[currentMovementIndex]}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-600 disabled:to-gray-600"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  {currentMovementIndex === tutorial.movements.length - 1 ? "Complete Tutorial" : "Next Movement"}
                </Button>

                {movementCompleted[currentMovementIndex] && (
                  <div className="text-center p-2 bg-green-900 bg-opacity-50 rounded-lg border border-green-700">
                    <CheckCircle2 className="w-5 h-5 text-green-400 mx-auto mb-1" />
                    <p className="text-xs text-green-200">Movement Mastered!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6 bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white text-lg">Tutorial Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
              {tutorial.movements.map((movement, index) => (
                <div
                  key={movement.id}
                  className={`flex-1 h-2 rounded-full ${
                    index < currentMovementIndex
                      ? "bg-green-500"
                      : index === currentMovementIndex
                      ? movementCompleted[index]
                        ? "bg-green-500"
                        : "bg-blue-500"
                      : "bg-gray-600"
                  }`}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-400">
              {tutorial.movements.map((movement, index) => (
                <span key={movement.id} className={index === currentMovementIndex ? "text-white font-medium" : ""}>
                  {movement.name}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}