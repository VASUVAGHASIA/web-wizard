import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageIcon, Users, Shield, Eye } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6 text-balance">Student Image Gallery</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8 text-pretty">
            A secure platform for students to share their creative work with admin approval and public viewing. Showcase
            your talent, get feedback, and inspire others.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/gallery">
                <Eye className="h-5 w-5 mr-2" />
                Explore Gallery
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/student">
                <ImageIcon className="h-5 w-5 mr-2" />
                Upload Your Art
              </Link>
            </Button>
          </div>
        </div>

        {/* Main Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader>
              <Eye className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Public Gallery</CardTitle>
              <CardDescription>
                Browse approved student artwork and creative projects from talented artists
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/gallery">
                <Button className="w-full">View Gallery</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader>
              <ImageIcon className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Student Portal</CardTitle>
              <CardDescription>Upload your images, track submission status, and manage your portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/student">
                <Button className="w-full bg-transparent" variant="outline">
                  Student Login
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader>
              <Shield className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Admin Console</CardTitle>
              <CardDescription>Review and moderate student submissions with comprehensive tools</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin">
                <Button className="w-full" variant="secondary">
                  Admin Access
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Why Choose Our Platform?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center group">
              <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-4 w-20 h-20 mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Users className="h-12 w-12 text-blue-600 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Role-Based Access</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Secure authentication with student, moderator, and admin roles ensuring proper access control
              </p>
            </div>
            <div className="text-center group">
              <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-4 w-20 h-20 mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Shield className="h-12 w-12 text-green-600 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Content Safety</h3>
              <p className="text-gray-600 dark:text-gray-300">
                AI-powered content moderation and comprehensive manual review process for quality assurance
              </p>
            </div>
            <div className="text-center group">
              <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full p-4 w-20 h-20 mx-auto mb-6 group-hover:scale-110 transition-transform">
                <ImageIcon className="h-12 w-12 text-purple-600 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Smart Processing</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Automatic image optimization, metadata extraction, and intelligent categorization
              </p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-white/50 dark:bg-gray-800/50 rounded-2xl p-8 backdrop-blur-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">1000+</div>
              <div className="text-gray-600 dark:text-gray-300">Artworks Shared</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">500+</div>
              <div className="text-gray-600 dark:text-gray-300">Active Students</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">50+</div>
              <div className="text-gray-600 dark:text-gray-300">Schools</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-600 mb-2">99%</div>
              <div className="text-gray-600 dark:text-gray-300">Approval Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
