"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Pose, POSE_CONNECTIONS, Results } from "@mediapipe/pose";
import { Camera } from "@mediapipe/camera_utils";
import * as mpDrawing from "@mediapipe/drawing_utils";

const WS_URL = "ws://localhost:8000/ws/pose";
const STATIC_URL = "http://localhost:8000/static/reference_poses/";

export default function WebcamPose() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ws = useRef<WebSocket | null>(null);
  const poseRef = useRef<Pose | null>(null);
  const cameraRef = useRef<Camera | null>(null);

  const [feedback, setFeedback] = useState("Align with the pose to start.");
  const [accuracy, setAccuracy] = useState(0);
  const [poseImg, setPoseImg] = useState("pose1.jpg");
  const [isLoading, setIsLoading] = useState(true);

  // --- WebSocket handler ---
  const onWebSocketMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      if (data.error) {
        setFeedback(`Error: ${data.error}`);
        return;
      }
      setFeedback(data.feedback);
      // smooth out accuracy
      setAccuracy((prev) => prev * 0.8 + data.accuracy * 0.2);
      if (data.current_pose) setPoseImg(data.current_pose);
    } catch (e) {
      console.error("WS message parse error:", e);
    }
  }, []);

  // --- Pose detection handler ---
  const onResults = useCallback(
    (results: Results) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!ctx || !canvas) return;

      canvas.width = results.image.width;
      canvas.height = results.image.height;

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Mirror the canvas
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

      if (results.poseLandmarks) {
        // Draw skeleton
        mpDrawing.drawConnectors(ctx, results.poseLandmarks, POSE_CONNECTIONS, {
          color: "#4ade80",
          lineWidth: 3,
        });
        mpDrawing.drawLandmarks(ctx, results.poseLandmarks, {
          color: "#f87171",
          lineWidth: 2,
          radius: 4,
        });

        // Flip X for mirrored camera before sending to backend
        const mirroredLandmarks = results.poseLandmarks.map((lm) => ({
          ...lm,
          x: 1 - lm.x,
        }));

        if (ws.current?.readyState === WebSocket.OPEN) {
          ws.current.send(JSON.stringify({ landmarks: mirroredLandmarks }));
        }
      }

      ctx.restore();
    },
    []
  );

  // --- Setup MediaPipe + WebSocket ---
  useEffect(() => {
    // WebSocket
    ws.current = new WebSocket(WS_URL);
    ws.current.onopen = () => console.log("✅ WebSocket connected");
    ws.current.onclose = () => console.log("❌ WebSocket disconnected");
    ws.current.onmessage = onWebSocketMessage;

    // Mediapipe Pose
    const pose = new Pose({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`,
    });
    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    pose.onResults(onResults);
    poseRef.current = pose;

    return () => {
      ws.current?.close();
      cameraRef.current?.stop();
    };
  }, [onResults, onWebSocketMessage]);

  // --- Start camera after video loads ---
  const handleUserMedia = useCallback(() => {
    const videoElement = webcamRef.current?.video;
    if (!videoElement || !poseRef.current) return;

    const camera = new Camera(videoElement, {
      onFrame: async () => {
        if (webcamRef.current?.video) {
          await poseRef.current!.send({ image: webcamRef.current.video });
          if (isLoading) setIsLoading(false);
        }
      },
      width: 640,
      height: 480,
    });
    camera.start();
    cameraRef.current = camera;
  }, [isLoading]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* User Pose */}
        <div className="flex flex-col items-center bg-gray-100 p-4 rounded-xl">
          <h3 className="text-xl font-semibold mb-2 text-gray-700">
            Your Pose
          </h3>
          <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-inner">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white z-20">
                <p>Starting camera...</p>
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full"
            />
            <Webcam
              ref={webcamRef}
              mirrored={true}
              className="absolute w-full h-full object-cover opacity-0"
              videoConstraints={{ width: 640, height: 480 }}
              onUserMedia={handleUserMedia}
            />
          </div>
        </div>

        {/* Target Pose */}
        <div className="flex flex-col items-center bg-gray-100 p-4 rounded-xl">
          <h3 className="text-xl font-semibold mb-2 text-gray-700">
            Target Pose
          </h3>
          <div className="relative w-full aspect-video bg-white rounded-lg overflow-hidden shadow-inner">
            <img
              src={`${STATIC_URL}${poseImg}`}
              alt="Target Pose"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>

      {/* Accuracy + Feedback */}
      <div className="w-full md:w-2/3 mt-6">
        <div className="w-full bg-gray-200 rounded-full h-5 shadow-inner">
          <div
            className="h-5 rounded-full transition-all duration-300 ease-in-out bg-gradient-to-r from-green-400 to-blue-500"
            style={{ width: `${accuracy}%` }}
          />
        </div>
        <p className="text-center mt-3 text-2xl font-bold text-gray-800">
          Accuracy: {accuracy.toFixed(1)}%
        </p>
        <p className="text-center text-gray-600 mt-1 text-lg h-6">{feedback}</p>
      </div>
    </div>
  );
}
