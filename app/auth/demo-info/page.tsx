"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, User, Mail, Lock, Info, Play, UserCheck } from "lucide-react"

export default function DemoInfoPage() {
  const demoAccounts = [
    {
      name: "Demo User",
      email: "demo@danceguru.ai",
      password: "demo123",
      description: "General demo account for testing all features",
      role: "Student",
    },
    {
      name: "John Doe",
      email: "john@demo.com",
      password: "password123",
      description: "Advanced user with completed lessons",
      role: "Advanced Student",
    },
    {
      name: "Jane Smith",
      email: "jane@demo.com",
      password: "password123",
      description: "Beginner user just starting their journey",
      role: "Beginner",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Home
          </Link>
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">D</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">DanceGuru AI</h1>
            </div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Demo Mode Information</h2>
          <p className="text-gray-600">Try our platform with these demo accounts</p>
        </div>

        {/* Demo Info Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-800">
              <Info className="w-5 h-5 mr-2" />
              About Demo Mode
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-blue-700 space-y-2">
              <p>• This is a fully functional demo of DanceGuru AI</p>
              <p>• All features work without requiring a real backend</p>
              <p>• Your progress is saved locally during the session</p>
              <p>• Camera functionality works for pose detection</p>
              <p>• No real data is stored or transmitted</p>
            </div>
          </CardContent>
        </Card>

        {/* Demo Accounts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {demoAccounts.map((account, index) => (
            <Card key={index} className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <UserCheck className="w-5 h-5 mr-2 text-orange-600" />
                    {account.name}
                  </CardTitle>
                  <Badge variant="secondary">{account.role}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{account.email}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Lock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{account.password}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">{account.description}</p>
                  <Button asChild className="w-full mt-4">
                    <Link href="/auth/login">
                      <Play className="w-4 h-4 mr-2" />
                      Try This Account
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">New to DanceGuru?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Create a new demo account to experience the full signup process.</p>
              <Button asChild className="w-full">
                <Link href="/auth/signup">
                  <User className="w-4 h-4 mr-2" />
                  Create Demo Account
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Already Have Credentials?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Sign in with one of the demo accounts listed above.</p>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/auth/login">
                  <Lock className="w-4 h-4 mr-2" />
                  Sign In Now
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>
            This demo showcases the UI and functionality of DanceGuru AI.{" "}
            <Link href="/" className="text-orange-600 hover:text-orange-700">
              Return to homepage
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
