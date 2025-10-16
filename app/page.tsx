"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Play, Users, Award, BookOpen, FileX, Bold, WineOff, TrophyIcon } from "lucide-react"
import Link from "next/link"
import { getCurrentUser, logout } from "@/app/actions/auth"
import gsap from 'gsap'
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
gsap.registerPlugin(ScrollTrigger);

const danceStyles = [
  {
    id: "bharatanatyam",
    name: "Bharatanatyam",
    description: "Classical dance from Tamil Nadu with intricate hand gestures and expressions",
    difficulty: "Intermediate",
    duration: "45 min",
    poses: 12,
    image: "/placeholder.svg?height=200&width=300&text=Bharatanatyam+Dancer",
  },
  {
    id: "kathak",
    name: "Kathak",
    description: "North Indian classical dance known for spins and storytelling",
    difficulty: "Advanced",
    duration: "50 min",
    poses: 15,
    image: "/placeholder.svg?height=200&width=300&text=Kathak+Dancer",
  },
  {
    id: "odissi",
    name: "Odissi",
    description: "Classical dance from Odisha with sculptural poses",
    difficulty: "Beginner",
    duration: "40 min",
    poses: 10,
    image: "/placeholder.svg?height=200&width=300&text=Odissi+Dancer",
  },
  {
    id: "kuchipudi",
    name: "Kuchipudi",
    description: "Classical dance from Andhra Pradesh with dramatic expressions",
    difficulty: "Intermediate",
    duration: "42 min",
    poses: 11,
    image: "/placeholder.svg?height=200&width=300&text=Kuchipudi+Dancer",
  },
]

// Tutorial/video sequences for each dance style
const danceTutorials = {
  bharatanatyam: [
    { id: 1, title: "Basic Hand Positions", duration: "5 min", completed: true },
    { id: 2, title: "Araimandi Stance", duration: "8 min", completed: true },
    { id: 3, title: "Muzhumandi Position", duration: "10 min", completed: false },
    { id: 4, title: "Basic Adavus", duration: "15 min", completed: false },
    { id: 5, title: "Eye Movements", duration: "12 min", completed: false },
  ],
  kathak: [
    { id: 1, title: "Basic Posture", duration: "6 min", completed: false },
    { id: 2, title: "Tatkar Steps", duration: "12 min", completed: false },
    { id: 3, title: "Pirouettes", duration: "18 min", completed: false },
  ],
  odissi: [
    { id: 1, title: "Chouka Position", duration: "7 min", completed: true },
    { id: 2, title: "Tribhangi Pose", duration: "10 min", completed: false },
    { id: 3, title: "Basic Movements", duration: "14 min", completed: false },
  ],
  kuchipudi: [
    { id: 1, title: "Basic Stance", duration: "5 min", completed: false },
    { id: 2, title: "Mandala Positions", duration: "11 min", completed: false },
    { id: 3, title: "Expression Basics", duration: "13 min", completed: false },
  ],
}

// Calculate completion percentage for each dance
const getCompletionPercentage = (danceId: string) => {
  const tutorials = danceTutorials[danceId as keyof typeof danceTutorials] || []
  const completed = tutorials.filter((t) => t.completed).length
  return Math.round((completed / tutorials.length) * 100)
}

export default function HomePage() {
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser()
        setUser(userData)
      } catch (error) {
        console.error("Failed to fetch user:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchUser()
  }, [])

  useEffect(() => {
    const path = document.querySelector("#tutorial-path") as SVGPathElement;
    if (!path) return;

    const cards = gsap.utils.toArray<HTMLElement>(".step-card");
    const pathLength = path.getTotalLength();

    // Set initial stroke for path animation
    path.style.strokeDasharray = `${pathLength}`;
    path.style.strokeDashoffset = `${pathLength}`;

    // Animate path as user scrolls
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });

    // Relative positions of cards along the path (0 = start, 1 = end)
    const cardPositions = [0, 0.3, 0.6, 0.85];

    const positionCards = () => {
      cards.forEach((card, i) => {
        const point = path.getPointAtLength(pathLength * cardPositions[i]);
        const cardRect = card.getBoundingClientRect();

        // Position card using absolute coordinates relative to SVG container
        card.style.left = `${point.w + cardRect.width}px`;
        card.style.top = `${point.y + cardRect.height}px`;
      });
    };

    // Initial positioning
    positionCards();

    // Fade-in animation on scroll
    cards.forEach((card) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    // Recalculate positions on window resize
    window.addEventListener("resize", positionCards);
    return () => window.removeEventListener("resize", positionCards);
  }, []);


  const handleLogout = async () => {
    try {
      await logout()
      setUser(null)
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50" >
      {/* Header */}
      < header className="bg-white shadow-sm border-b" >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >
          <div className="flex justify-between items-center py-6" >
            <div className="flex items-center space-x-3" >
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg flex items-center justify-center" >
                <span className="text-white font-bold text-lg" > D </span>
              </div>
              < div >
                <h1 className="text-2xl font-bold text-gray-900" > Natya Vision </h1>
                < p className="text-sm text-gray-600" > Traditional Dance Learning Platform </p>
              </div>
            </div>
            < div className="flex items-center space-x-4" >
              {
                isLoading ? (
                  <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" > </div>
                ) : user ? (
                  <div className="flex items-center space-x-3" >
                    <span className="text-sm text-gray-600" > Welcome, {user.email.split(" ")[0]}! </span>
                    < Button variant="outline" asChild >
                      <Link href="/dashboard" > Dashboard </Link>
                    </Button>
                    < Button variant="outline" onClick={handleLogout} >
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button variant="outline" asChild >
                      <Link href="/auth/login" > Sign In </Link>
                    </Button>
                    < Button asChild >
                      <Link href="/auth/signup" > Get Started </Link>
                    </Button>
                  </>
                )
              }
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16" >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center" >
          <h2 className="text-4xl font-bold text-gray-900 mb-4" > Learn Traditional Indian Dances with AI </h2>
          < p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto font-moz" id="abstract">
            Master classical dance forms with real - time pose detection, personalized feedback, and step - by - step guidance
            from expert instructors.
          </p>
          < div className="flex justify-center space-x-8 mb-12" >
            <div className="flex items-center space-x-2" >
              <Users className="w-5 h-5 text-orange-500" />
              <span className="text-gray-700" > 10,000 + Students </span>
            </div>
            < div className="flex items-center space-x-2" >
              <Award className="w-5 h-5 text-orange-500" />
              <span className="text-gray-700" > Expert Instructors </span>
            </div>
            < div className="flex items-center space-x-2" >
              <BookOpen className="w-5 h-5 text-orange-500" />
              <span className="text-gray-700" > 4 Dance Forms </span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <img
          className="absolute  left-[10%]"
          src={`pngwing.com(3).png`} />

        {/* <img
          className="absolute  -bottom-[100%] left-[10%] h-140 "
          src={"svgNatyam.png"} /> */}

        <img
          className="absolute right-10 -bottom-[60%] h-200"
          src={`pngwing.com(2).png`} />

        {/* <img
          className="absolute left-[10%] -bottom-[110%] h-180 "
          src={`pngwing.com(7).png`} /> */}

        {/* <img
          className="absolute left-[10%] -bottom-[110%] h-180 "
          src={`pngwing.com(6).png`} /> */}

      </section>

      {/* Steps Section */}
      <section className="tutorial-section flex items-center justify-center relative h-[1400px] m-3">
        {/* SVG Path */}
        <h2 className="absolute top-0 text-4xl font-bold text-gray-900 mb-4" >How to use platform</h2>
        <svg
          className="absolute"
          width="250"    // smaller width
          height="1200"  // smaller height
          viewBox="0 0 250 1200"
        >
          <defs>
            <marker
              id="arrow"
              markerWidth="10"
              markerHeight="10"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L9,3 z" fill="black" />
            </marker>
          </defs>
          <path
            id="tutorial-path"
            d="M125 50 
       C 220 200, 30 350, 125 500 
       S 220 800, 125 1000
       S 30 1200, 125 1100"
            stroke="orange"
            strokeWidth="10"
            fill="none"
          />
        </svg>


        {/* Step Cards */}

        <Card
          className={
            `
            absolute step-card opacity-0 
            bg-white shadow-lg p-0
            flex flex-row items-center
            `
          }>
          <CardTitle className="text-2xl flex p-3 m-0 font-extrabold">
            <p className="">Step 1</p>
          </CardTitle>
          <CardContent className="border-l-2 m-0 max-w-50 ">
            <p className="text-gray-600" >Select the dance you want to learn</p>
          </CardContent>
        </Card>

        <Card
          className={
            `
            absolute step-card opacity-0 
            bg-white shadow-lg 
            p-0
            flex flex-row items-center
            `
          }>
          <CardTitle className="text-2xl flex p-3 m-0 font-extrabold">
            <p className="">Step 2</p>
          </CardTitle>
          <CardContent className="flex item-center border-l-2 m-0 max-w-50 ">
            <p className="text-gray-600">Select the song </p>
          </CardContent>
        </Card>

        <Card
          className={
            `
            absolute step-card opacity-0 
            bg-white shadow-lg 
            p-0
            flex flex-row items-center
            `
          }>
          <CardTitle className="text-2xl flex p-3 m-0 font-extrabold">
            <p className="">Step 3</p>
          </CardTitle>
          <CardContent className="flex item-center border-l-2 m-0 max-w-50 ">
            <p className="text-gray-600">learn and practise </p>
          </CardContent>
        </Card>

        <Card
          className={
            `
            absolute step-card opacity-0 
            bg-white shadow-lg 
            p-0
            flex flex-row items-center
            `
          }>
          <CardTitle className="text-2xl flex items-center p-3 m-0 font-extrabold">
            <p className="mr-5">Step 4</p>
            <img src={"trophy.gif"} className="h-12" />
          </CardTitle>
          <CardContent className="flex item-center border-l-2 m-0 max-w-50 ">
            <p className="text-gray-600">Achivement Unlocked</p>
          </CardContent>
        </Card>

      </section>

      {/* Features Section */}
      <section className="py-16 bg-white" >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12" > Why Choose Natya Vision ? </h3>
          < div className="grid grid-cols-1 md:grid-cols-3 gap-8" >
            <div className="text-center" >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4" >
                <Play className="w-8 h-8 text-orange-600" />
              </div>
              < h4 className="text-xl font-semibold mb-2" > Real - time Feedback </h4>
              < p className="text-gray-600" >
                Get instant feedback on your poses with 80 % accuracy matching using AI pose detection
              </p>
            </div>
            < div className="text-center" >
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4" >
                <Users className="w-8 h-8 text-pink-600" />
              </div>
              < h4 className="text-xl font-semibold mb-2" > Progressive Learning </h4>
              < p className="text-gray-600" > Master basic poses before moving to complex dance sequences </p>
            </div>
            < div className="text-center" >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4" >
                <Award className="w-8 h-8 text-purple-600" />
              </div>
              < h4 className="text-xl font-semibold mb-2" > Expert Guidance </h4>
              < p className="text-gray-600" >
                Learn from certified instructors with years of experience in classical dance
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
