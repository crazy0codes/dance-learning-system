"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, Star } from "lucide-react"

interface ProgressTrackerProps {
  poses: Array<{
    id: string
    name: string
    completed: boolean
    score?: number
  }>
  currentPoseIndex: number
}

export function ProgressTracker({ poses, currentPoseIndex }: ProgressTrackerProps) {
  const completedCount = poses.filter((pose) => pose.completed).length
  const totalProgress = (completedCount / poses.length) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          Learning Progress
          <Badge variant="secondary">
            {completedCount}/{poses.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Overall Progress</span>
              <span>{Math.round(totalProgress)}%</span>
            </div>
            <Progress value={totalProgress} className="h-2" />
          </div>

          <div className="space-y-2">
            {poses.map((pose, index) => (
              <div
                key={pose.id}
                className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                  index === currentPoseIndex
                    ? "bg-blue-50 border border-blue-200"
                    : pose.completed
                      ? "bg-green-50"
                      : "bg-gray-50"
                }`}
              >
                <div className="flex items-center space-x-3">
                  {pose.completed ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : index === currentPoseIndex ? (
                    <div className="w-5 h-5 border-2 border-blue-500 rounded-full animate-pulse" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400" />
                  )}
                  <span
                    className={`text-sm ${index === currentPoseIndex ? "font-medium text-blue-700" : "text-gray-700"}`}
                  >
                    {pose.name}
                  </span>
                </div>

                {pose.completed && pose.score && (
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium">{pose.score}%</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
