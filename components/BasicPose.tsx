import { CircleAlert, CircleCheckBig, ExternalLink, Link2, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import Link from "next/link";


export function BasicPose() {
    const isCompleted = false;
    const danceType = "bharatanatyam"
    return (
        <Card className={`mb-6 outline-1 ${isCompleted ? "bg-green-100 outline-green-300" : "bg-red-100 outline-red-300"}`}>
            <CardContent>

                <div className={`flex items-center space-x-4`}>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                        { !isCompleted 
                        ? <CircleAlert className="w-10 h-10 text-red-600" />
                        : <CircleCheckBig className="w-10 h-10 text-green-600" />
                        }
                    </div>

                    <div>
                        <h3 className={`flex  items-center text-lg font-semibold text-${isCompleted ? "green" : "red"}-600 mb-2`}>Basic Poses {isCompleted ? "Completed": "Incomplete"}</h3>
                        <p className={`text-${isCompleted ? "green" : "red"}-600 text-sm`}>
                           {isCompleted 
                           ? "You have completed all the basic poses!! Start you training !!" 
                           : "You have to complete all the basic poses before start training"
                           } 
                        </p>
                        <Link href={`/staticposes/${danceType}`} >
                         <small className="flex items-center text-blue-800">
                            <ExternalLink className="mr-1 h-5"/>
                            <p className="underline">click here</p></small>
                        </Link>
                    </div>
                </div>

            </CardContent>
        </Card>
    )
}