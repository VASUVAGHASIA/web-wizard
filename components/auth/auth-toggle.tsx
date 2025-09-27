"use client"

import { useState } from "react"
import { LoginForm } from "./login-form"
import { SignupForm } from "./signup-form"
import { Button } from "@/components/ui/button"

interface AuthToggleProps {
  userType: "student" | "admin"
}

export function AuthToggle({ userType }: AuthToggleProps) {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="space-y-6">
      {isLogin ? <LoginForm userType={userType} /> : <SignupForm userType={userType} />}

      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
        </p>
        <Button variant="outline" onClick={() => setIsLogin(!isLogin)} className="w-full max-w-md">
          {isLogin ? "Create Account" : "Sign In"}
        </Button>
      </div>
    </div>
  )
}
