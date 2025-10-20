"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Pose, POSE_CONNECTIONS, Results } from "@mediapipe/pose";
import { Camera } from "@mediapipe/camera_utils";
import * as mpDrawing from "@mediapipe/drawing_utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Target, Video } from "lucide-react";

const WS_URL = "ws://localhost:8000/ws/pose";
const STATIC_URL = "http://localhost:8000/static/reference_poses/";

export default function WebcamPose() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ws = useRef<WebSocket | null>(null);
  const poseRef = useRef<Pose | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const lastSpokenFeedback = useRef<string>("");
  const isSpeechEnabledRef = useRef<boolean>(false);

  const [feedback, setFeedback] = useState("Connecting to server...");
  const [accuracy, setAccuracy] = useState(0);
  const [poseImg, setPoseImg] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  // Load voices on mount (Firefox requires this)
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        console.log(`✅ Loaded ${voices.length} voices:`, voices.map(v => v.name));
        setVoicesLoaded(true);
      }
    };

    // Try loading immediately
    loadVoices();

    // Firefox fires this event when voices are loaded
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Fallback: try again after delay
    const timer = setTimeout(loadVoices, 1000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // Keep ref in sync with state
  useEffect(() => {
    isSpeechEnabledRef.current = isSpeechEnabled;
  }, [isSpeechEnabled]);

  // Speech synthesis function (stable reference)
  const speak = useCallback((text: string) => {
    if (!isSpeechEnabledRef.current || !text || !voicesLoaded) return;
    
    // Clean the text for better speech
    let cleanText = text
      .replace(/[⚠️✅🕒📸🟢🔴❌]/g, '') // Remove emojis
      .replace(/°/g, ' degrees')
      .replace(/\d+\.\d+s/g, (match) => match.replace('s', ' seconds'))
      .trim();
    
    // Don't repeat the same feedback
    if (cleanText === lastSpokenFeedback.current) return;
    lastSpokenFeedback.current = cleanText;

    // Cancel any ongoing speech
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.error('Error canceling speech:', e);
    }

    setTimeout(() => {
      try {
        const voices = window.speechSynthesis.getVoices();
        
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = 'en-US';
        
        // Use first English voice
        const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
        
        utterance.onstart = () => console.log('🔊 Speaking:', cleanText);
        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event);
        };
        
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.error('Error speaking:', e);
      }
    }, 100);
  }, [voicesLoaded]); // Add voicesLoaded to dependencies

  // --- WebSocket handler ---
  const onWebSocketMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      if (data.error) {
        const errorMsg = `Error: ${data.error}`;
        setFeedback(errorMsg);
        speak(errorMsg);
        setIsConnected(false);
        return;
      }
      
      const feedbackMsg = data.feedback || "Keep adjusting your pose!";
      setFeedback(feedbackMsg);
      
      // Speak feedback for important messages
      if (
        feedbackMsg.includes("Hold") ||
        feedbackMsg.includes("Adjust") ||
        feedbackMsg.includes("complete") ||
        feedbackMsg.includes("completed") ||
        feedbackMsg.includes("Ready") ||
        feedbackMsg.includes("Moving")
      ) {
        speak(feedbackMsg);
      }
      
      setAccuracy((prev) => {
        const target = data.accuracy || 0;
        return prev * 0.7 + target * 0.3;
      });
      
      if (data.current_pose) {
        setPoseImg(data.current_pose);
      }
    } catch (e) {
      console.error("WS message parse error:", e);
    }
  }, [speak]);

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

      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

      if (results.poseLandmarks) {
        mpDrawing.drawConnectors(ctx, results.poseLandmarks, POSE_CONNECTIONS, {
          color: "#22c55e",
          lineWidth: 4,
        });
        mpDrawing.drawLandmarks(ctx, results.poseLandmarks, {
          color: "#ef4444",
          lineWidth: 2,
          radius: 5,
        });

        if (ws.current?.readyState === WebSocket.OPEN) {
          const landmarksData = results.poseLandmarks.map((lm) => ({
            x: lm.x,
            y: lm.y,
            z: lm.z,
            visibility: lm.visibility,
          }));
          
          ws.current.send(JSON.stringify({ landmarks: landmarksData }));
        }
      }

      ctx.restore();
    },
    []
  );

  // --- Setup MediaPipe + WebSocket ---
  useEffect(() => {
    ws.current = new WebSocket(WS_URL);
    
    ws.current.onopen = () => {
      console.log("✅ WebSocket connected");
      setIsConnected(true);
      setFeedback("Ready! Align with the reference pose.");
    };
    
    ws.current.onclose = () => {
      console.log("❌ WebSocket disconnected");
      setIsConnected(false);
      setFeedback("Connection lost. Please refresh the page.");
    };
    
    ws.current.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsConnected(false);
      setFeedback("Connection error. Check if backend is running.");
    };
    
    ws.current.onmessage = onWebSocketMessage;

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
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        console.error('Cleanup error:', e);
      }
      ws.current?.close();
      cameraRef.current?.stop();
    };
  }, [onResults, onWebSocketMessage]); // speak removed from dependencies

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

  const getAccuracyColor = () => {
    if (accuracy >= 70) return "bg-green-500";
    if (accuracy >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getAccuracyGradient = () => {
    if (accuracy >= 70) return "from-green-400 via-green-500 to-green-600";
    if (accuracy >= 50) return "from-yellow-400 via-yellow-500 to-orange-500";
    return "from-red-400 via-red-500 to-red-600";
  };

  const toggleSpeech = () => {
    if (!voicesLoaded) {
      console.warn("⚠️ Voices not loaded yet. Please wait...");
      alert("Audio system is loading. Please try again in a moment.");
      return;
    }

    setIsSpeechEnabled((prev) => {
      const newState = !prev;
      if (!newState) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {
          console.error('Error canceling speech:', e);
        }
        lastSpokenFeedback.current = "";
      } else {
        // Initialize and test speech - Firefox needs a longer delay
        setTimeout(() => {
          try {
            const voices = window.speechSynthesis.getVoices();
            console.log('🔊 Using voices:', voices.length);
            
            const utterance = new SpeechSynthesisUtterance("Voice feedback enabled");
            utterance.rate = 0.9;
            utterance.volume = 1.0;
            utterance.lang = 'en-US';
            
            // Use first English voice
            const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
            if (englishVoice) {
              utterance.voice = englishVoice;
              console.log('🎤 Using voice:', englishVoice.name);
            }
            
            utterance.onstart = () => console.log("✅ Speech started");
            utterance.onend = () => console.log("✅ Speech ended");
            utterance.onerror = (e) => console.error("❌ Speech error:", e);
            
            window.speechSynthesis.speak(utterance);
            console.log("✅ Voice enabled - utterance queued");
          } catch (e) {
            console.error('Error enabling speech:', e);
          }
        }, 100);
      }
      return newState;
    });
  };

  const testAudio = () => {
    if (!voicesLoaded) {
      console.warn("⚠️ Voices not loaded yet");
      alert("Audio system is still loading. Please wait a moment and try again.");
      return;
    }

    console.log("🔊 Testing audio...");
    try {
      const voices = window.speechSynthesis.getVoices();
      console.log(`Available voices: ${voices.length}`);
      
      const utterance = new SpeechSynthesisUtterance("This is a test. Audio is working.");
      utterance.rate = 0.9;
      utterance.volume = 1.0;
      utterance.lang = 'en-US';
      
      const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
      if (englishVoice) {
        utterance.voice = englishVoice;
        console.log('🎤 Test using voice:', englishVoice.name);
      }
      
      utterance.onstart = () => console.log("✅ Test speech started");
      utterance.onend = () => console.log("✅ Test speech ended");
      utterance.onerror = (e) => console.error("❌ Test speech error:", e);
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("❌ Test failed:", e);
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-6 overflow-hidden">
      <div className="h-full max-w-[1920px] mx-auto flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">POSE TRAINING</h1>
            <p className="text-lg text-slate-400 mt-1 font-medium">Follow the reference and hold to advance</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={testAudio}
              className={`px-4 py-2 rounded-lg transition-colors border-2 text-white font-semibold text-sm ${
                voicesLoaded 
                  ? 'bg-blue-600 hover:bg-blue-700 border-blue-500' 
                  : 'bg-gray-600 border-gray-500 cursor-not-allowed opacity-50'
              }`}
              title={voicesLoaded ? "Test audio" : "Loading voices..."}
              disabled={!voicesLoaded}
            >
              🔊 Test Audio {!voicesLoaded && '(Loading...)'}
            </button>
            <button
              onClick={toggleSpeech}
              className={`p-3 rounded-full transition-all border-2 ${
                isSpeechEnabled 
                  ? 'bg-green-600 hover:bg-green-700 border-green-500' 
                  : voicesLoaded
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700'
                  : 'bg-gray-600 border-gray-500 cursor-not-allowed opacity-50'
              }`}
              title={
                !voicesLoaded 
                  ? "Loading voices..." 
                  : isSpeechEnabled 
                  ? "Mute voice (Click to disable)" 
                  : "Enable voice (Click to activate)"
              }
              disabled={!voicesLoaded}
            >
              {isSpeechEnabled ? (
                <Volume2 className="w-6 h-6 text-white" />
              ) : (
                <VolumeX className="w-6 h-6 text-slate-400" />
              )}
            </button>
            <Badge 
              variant={isConnected ? "default" : "destructive"}
              className="text-base px-5 py-2.5 font-semibold"
            >
              {isConnected ? "🟢 CONNECTED" : "🔴 DISCONNECTED"}
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex gap-4 min-h-0">
          {/* Left: User Video (70%) */}
          <Card className="flex-[7] shadow-2xl border-4 border-slate-800 overflow-hidden bg-slate-900">
            <CardContent className="p-0 h-full relative">
              <div className="absolute top-6 left-6 z-10 flex items-center gap-3 bg-black/70 backdrop-blur-md px-5 py-3 rounded-xl border border-white/20">
                <Video className="w-7 h-7 text-white" />
                <span className="text-white font-bold text-xl tracking-wide">YOUR POSE</span>
              </div>
              
              {/* Large Accuracy Display on Video */}
              <div className="absolute top-6 right-6 z-10 bg-black/70 backdrop-blur-md px-8 py-4 rounded-2xl border border-white/20">
                <div className={`text-7xl font-black bg-gradient-to-r ${getAccuracyGradient()} bg-clip-text text-transparent`}>
                  {accuracy.toFixed(0)}%
                </div>
              </div>
              
              <div className="relative w-full h-full bg-slate-950">
                {isLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20">
                    <div className="w-20 h-20 border-4 border-white/30 border-t-white rounded-full animate-spin mb-6"></div>
                    <p className="text-white text-2xl font-bold">Starting camera...</p>
                  </div>
                )}
                
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full object-contain"
                />
                <Webcam
                  ref={webcamRef}
                  mirrored={true}
                  className="absolute inset-0 w-full h-full object-contain opacity-0"
                  videoConstraints={{ 
                    width: 640, 
                    height: 480,
                    facingMode: "user" 
                  }}
                  onUserMedia={handleUserMedia}
                  onUserMediaError={(error) => {
                    console.error("Camera error:", error);
                    setFeedback("Camera access denied. Please allow camera access.");
                    setIsLoading(false);
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Right: Reference & Feedback (30%) */}
          <div className="flex-[3] flex flex-col gap-4 min-h-0">
            {/* Reference Pose */}
            <Card className="flex-1 shadow-2xl border-4 border-slate-800 overflow-hidden bg-slate-900">
              <CardContent className="p-0 h-full relative">
                <div className="absolute top-6 left-6 z-10 flex items-center gap-3 bg-black/70 backdrop-blur-md px-5 py-3 rounded-xl border border-white/20">
                  <Target className="w-7 h-7 text-white" />
                  <span className="text-white font-bold text-xl tracking-wide">TARGET</span>
                </div>
                
                <div className="relative w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-8">
                  {poseImg ? (
                    <img
                      src={`${STATIC_URL}${poseImg}`}
                      alt="Target Pose"
                      className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border-4 border-slate-700"
                      onError={(e) => {
                        console.error("Failed to load reference image:", poseImg);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="text-center text-slate-500">
                      <Target className="w-24 h-24 mx-auto mb-4 opacity-30" />
                      <p className="text-xl font-bold">Waiting...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Massive Feedback Display */}
            <Card className="shadow-2xl border-4 border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950">
              <CardContent className="p-8">
                <div className={`text-center p-10 rounded-2xl bg-gradient-to-r ${getAccuracyGradient()} shadow-2xl`}>
                  <p className="text-white text-4xl font-black leading-tight tracking-tight drop-shadow-lg">
                    {feedback}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}



// "use client";

// import React, { useState, useEffect } from 'react';

// interface WinningCelebrationProps {
//   points: number;
//   increment: number;
//   onClose?: () => void;
// }

// const WinningCelebration: React.FC<WinningCelebrationProps> = ({
//   points,
//   increment,
//   onClose
// }) => {
//   const [displayPoints, setDisplayPoints] = useState(points - increment);
//   const [isAnimating, setIsAnimating] = useState(true);

//   // Animate points counting up
//   useEffect(() => {
//     const duration = 1500;
//     const steps = 50;
//     const stepValue = increment / steps;
//     const stepDuration = duration / steps;
//     let currentStep = 0;

//     const interval = setInterval(() => {
//       currentStep++;
//       setDisplayPoints(prev => Math.min(prev + stepValue, points));

//       if (currentStep >= steps) {
//         clearInterval(interval);
//         setDisplayPoints(points);
//         setIsAnimating(false);
//       }
//     }, stepDuration);

//     return () => clearInterval(interval);
//   }, [increment, points]);

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center">
//       <div className="w-full max-w-lg mx-4">
//         <div className="bg-white rounded-xl shadow-xl p-12 text-center space-y-8 border-2 border-amber-100">
          
//           {/* Trophy GIF/Animation */}
//           <div className="flex justify-center">
//             <div className="relative h-40">
//               <img 
//                 src="/trophy.gif"
//                 alt="Trophy"
//                 className="w-full h-full object-contain"
//               />
//             </div>
//           </div>

//           {/* Points Display */}
//           <div className="space-y-4">
//             {/* Total Points with Increment */}
//             <div className="space-y-2">
//               <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Total Points
//               </p>
//               <div className="flex items-center justify-center gap-4">
//                 <p className="text-5xl font-black text-gray-800">
//                   {Math.floor(displayPoints).toLocaleString()}
//                 </p>
                
//                 {/* Increment Display - positioned to the right */}
//                 {isAnimating && (
//                   <div className="animate-slide-up">
//                     <p className="text-4xl font-bold text-amber-600">
//                       +{increment.toLocaleString()}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* OK Button */}
//           <button
//             onClick={onClose}
//             className="w-full py-5 bg-amber-400 hover:bg-amber-500 text-gray-800 font-bold text-2xl rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
//           >
//             OK
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Demo Component
// export default function WinningDemo() {
//   const [points, setPoints] = useState(1400);

//   const handleClose = () => {
//     console.log('Celebration closed');
//     // You can add navigation or other logic here
//   };

//   return (
//     <WinningCelebration
//       points={points}
//       increment={150}
//       onClose={handleClose}
//     />
//   );
// }