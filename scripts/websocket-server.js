import WebSocket, { WebSocketServer } from "ws"

const wss = new WebSocketServer({ port: 8080 })

console.log("WebSocket server started on port 8080")

// Pose comparison algorithm
function calculatePoseSimilarity(userPose, targetPose) {
  if (!userPose.keypoints || !targetPose.keyPoints) {
    return { similarity: 0, message: "Invalid pose data" }
  }

  // Simplified pose comparison algorithm
  let totalDistance = 0
  let validPoints = 0

  userPose.keypoints.forEach((userPoint, index) => {
    if (userPoint.confidence > 0.5 && targetPose.keyPoints[index]) {
      const targetPoint = targetPose.keyPoints[index]
      const distance = Math.sqrt(Math.pow(userPoint.x - targetPoint[0], 2) + Math.pow(userPoint.y - targetPoint[1], 2))
      totalDistance += distance
      validPoints++
    }
  })

  if (validPoints === 0) {
    return { similarity: 0, message: "No valid pose points detected" }
  }

  const averageDistance = totalDistance / validPoints
  const similarity = Math.max(0, Math.min(100, (1 - averageDistance) * 100))

  let message = ""
  if (similarity >= 80) {
    message = "Excellent! Perfect pose alignment."
  } else if (similarity >= 60) {
    message = "Good! Try to align your arms and legs better."
  } else if (similarity >= 40) {
    message = "Keep practicing! Focus on your posture and hand positions."
  } else {
    message = "Please adjust your pose. Check the reference video for guidance."
  }

  return { similarity: Math.round(similarity), message }
}

// Store client connections
const clients = new Set()

wss.on("connection", function connection(ws) {
  console.log("New client connected")
  clients.add(ws)

  ws.on("message", function message(data) {
    try {
      const parsedData = JSON.parse(data.toString())

      switch (parsedData.type) {
        case "POSE_DATA":
          const { userPose, targetPose, danceId, poseIndex } = parsedData.payload

          // Calculate pose similarity
          const result = calculatePoseSimilarity(userPose, targetPose)

          // Send feedback back to client
          ws.send(
            JSON.stringify({
              type: "POSE_FEEDBACK",
              payload: {
                similarity: result.similarity,
                message: result.message,
                danceId,
                poseIndex,
                timestamp: Date.now(),
              },
            }),
          )

          // Log for debugging
          console.log(`Pose similarity for ${targetPose.name}: ${result.similarity}%`)
          break

        case "SEQUENCE_COMPLETE":
          ws.send(
            JSON.stringify({
              type: "SEQUENCE_COMPLETE",
              payload: {
                message: "Congratulations! All poses completed successfully.",
                timestamp: Date.now(),
              },
            }),
          )
          break

        default:
          console.log("Unknown message type:", parsedData.type)
      }
    } catch (error) {
      console.error("Error processing message:", error)
      ws.send(
        JSON.stringify({
          type: "ERROR",
          payload: {
            message: "Error processing your request",
            error: error.message,
          },
        }),
      )
    }
  })

  ws.on("close", function close() {
    console.log("Client disconnected")
    clients.delete(ws)
  })

  ws.on("error", function error(err) {
    console.error("WebSocket error:", err)
    clients.delete(ws)
  })

  // Send welcome message
  ws.send(
    JSON.stringify({
      type: "CONNECTED",
      payload: {
        message: "Connected to DanceGuru AI server",
        timestamp: Date.now(),
      },
    }),
  )
})

// Broadcast function for sending messages to all clients
function broadcast(message) {
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message))
    }
  })
}

// Health check endpoint simulation
setInterval(() => {
  console.log(`Active connections: ${clients.size}`)
}, 30000)

process.on("SIGTERM", () => {
  console.log("Shutting down WebSocket server...")
  wss.close()
})
