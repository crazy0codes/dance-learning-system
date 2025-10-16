"use client"

import { useEffect, useRef, useState } from "react"
import { PoseLandmarker, FilesetResolver, DrawingUtils } from "@mediapipe/tasks-vision"

let poseLandmarker: PoseLandmarker | undefined = undefined
let lastVideoTime = -1

// Props for the component
interface PoseDetectorProps {
  onPoseDetected: (poseData: any) => void
  isEnabled: boolean
}

export function PoseDetector({ onPoseDetected, isEnabled }: PoseDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Function to initialize the MediaPipe PoseLandmarker
  const createPoseLandmarker = async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm",
      )
      poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
      })
      setIsLoading(false)
    } catch (e: any) {
      console.error("Error creating PoseLandmarker:", e)
      setError("Failed to load pose detection model. Please try again.")
    }
  }

  useEffect(() => {
    // Initialize on component mount
    createPoseLandmarker()
  }, [])

  const startWebcam = () => {
    // Check for browser support
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Your browser does not support webcam access.")
      return
    }

    const constraints = { video: { width: 640, height: 480 } }

    navigator.mediaDevices
      .getUserMedia(constraints)
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.addEventListener("loadeddata", predictWebcam)
        }
      })
      .catch((err) => {
        console.error(err)
        setError("Please enable webcam permissions to continue.")
      })
  }

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
    }
  }

  useEffect(() => {
    // Control webcam based on the 'isEnabled' prop from the parent
    if (isEnabled && !isLoading) {
      startWebcam()
    } else {
      stopWebcam()
    }
  }, [isEnabled, isLoading])

  const predictWebcam = () => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas || !poseLandmarker) return

    // Ensure canvas matches video dimensions
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const canvasCtx = canvas.getContext("2d")
    if (!canvasCtx) return

    // Drawing utils for visualizing the skeleton
    const drawingUtils = new DrawingUtils(canvasCtx)

    if (video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime
      const startTimeMs = performance.now()

      // Detect pose landmarks
      const results = poseLandmarker.detectForVideo(video, startTimeMs)

      canvasCtx.save()
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height)

      if (results.landmarks) {
        // Pass detected landmarks to the parent component
        onPoseDetected(results.landmarks)

        // Draw the skeleton lines and points
        for (const landmark of results.landmarks) {
          drawingUtils.drawConnectors(landmark, PoseLandmarker.POSE_CONNECTIONS, {
            color: "#00FF00",
            lineWidth: 4,
          })
          drawingUtils.drawLandmarks(landmark, {
            color: "#FF0000",
            lineWidth: 2,
          })
        }
      }

      canvasCtx.restore()
    }

    // Continue the loop
    if (isEnabled) {
      window.requestAnimationFrame(predictWebcam)
    }
  }

  return (
    <div className="relative w-full h-[300px] bg-black rounded-lg overflow-hidden flex items-center justify-center text-white">
      {isLoading && <div>Loading AI Model...</div>}
      {error && <div className="text-red-400 p-4 text-center">{error}</div>}
      {!isEnabled && !error && (
        <div className="text-center">
          <p className="text-gray-400">Your camera is off.</p>
          <p className="text-sm text-gray-500">Click 'Start Practice' to begin.</p>
        </div>
      )}

      {/* Video and Canvas for rendering */}
      <video ref={videoRef} autoPlay muted playsInline className="absolute w-full h-full object-cover" />
      <canvas ref={canvasRef} className="absolute w-full h-full" />
    </div>
  )
}