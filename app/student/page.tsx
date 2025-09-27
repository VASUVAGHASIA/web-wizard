import { AuthToggle } from "@/components/auth/auth-toggle"

export default function StudentAuthPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AuthToggle userType="student" />
      </div>
    </div>
  )
}
