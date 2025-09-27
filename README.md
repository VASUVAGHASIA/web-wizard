# Student Image Gallery

A comprehensive web application for students to upload and showcase their artwork with admin approval workflow, built with React.js and Node.js using MongoDB.

## Features

### 🎨 Student Features
- **Secure Upload**: Drag-and-drop image upload with progress tracking
- **Portfolio Management**: View all submitted images with status tracking
- **Real-time Status**: Track approval, rejection, or flagging status
- **Metadata Display**: View image details, upload date, and review feedback

### 👥 Admin Features
- **Review Console**: Comprehensive image review with approve/reject/flag actions
- **User Management**: Super admin controls for user roles and permissions
- **Analytics Dashboard**: Detailed statistics and usage analytics
- **Audit Logging**: Complete activity tracking and review history
- **Content Safety**: AI-powered content moderation integration

### 🌐 Public Features
- **Gallery Browse**: Public gallery of approved student artwork
- **Advanced Search**: Filter by tags, categories, and metadata
- **Interactive Features**: Like, share, and view detailed artwork information
- **Responsive Design**: Optimized for all devices and screen sizes

## Tech Stack

- **Frontend**: React.js, Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Node.js, Next.js API Routes
- **Database**: MongoDB with proper indexing and schema validation
- **Authentication**: JWT-based with role-based access control
- **UI Components**: shadcn/ui with custom components
- **Content Safety**: AI-powered image analysis and moderation

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB database
- Environment variables configured

### Installation

1. **Clone and Install**
   \`\`\`bash
   git clone <repository-url>
   cd student-gallery
   npm install
   \`\`\`

2. **Environment Setup**
   Add these environment variables to your Vercel project:
   - `JWT_SECRET`: Secret key for JWT token signing
   - `MONGODB_URI`: MongoDB connection string
   - `MONGODB_DB_NAME`: Database name

3. **Database Setup**
   Run the database setup script:
   \`\`\`bash
   npm run setup-db
   \`\`\`

4. **Development**
   \`\`\`bash
   npm run dev
   \`\`\`

## Project Structure

\`\`\`
├── app/                    # Next.js app directory
│   ├── admin/             # Admin dashboard and console
│   ├── student/           # Student portal and dashboard
│   ├── gallery/           # Public gallery pages
│   └── api/               # API routes
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── admin/            # Admin-specific components
│   ├── student/          # Student-specific components
│   ├── gallery/          # Gallery components
│   ├── upload/           # Image upload components
│   ├── ui/               # UI components (shadcn/ui)
│   ├── layout/           # Layout components
│   └── common/           # Shared components
├── lib/                  # Utility libraries
├── scripts/              # Database and utility scripts
└── hooks/                # Custom React hooks
\`\`\`

## User Roles

- **Student**: Upload images, view own submissions, track status
- **Moderator**: Review and approve/reject student submissions
- **Admin**: Full moderation access plus user management
- **Super Admin**: Complete system access including user role management

## Security Features

- JWT-based authentication with secure token handling
- Role-based access control (RBAC)
- Content safety with AI-powered image analysis
- Input validation and sanitization
- Secure file upload with type and size restrictions
- Audit logging for all administrative actions

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/verify` - Token verification

### Images
- `POST /api/images/upload` - Upload new image
- `GET /api/images/user` - Get user's images
- `POST /api/admin/images/review` - Review image (admin)

### Gallery
- `GET /api/gallery/images` - Get approved images
- `GET /api/gallery/stats` - Gallery statistics
- `POST /api/gallery/like` - Like/unlike image

### Admin
- `GET /api/admin/stats` - Admin dashboard statistics
- `GET /api/admin/analytics` - Detailed analytics

## Deployment

This application is optimized for deployment on Vercel:

1. **Push to GitHub**
2. **Connect to Vercel**
3. **Configure Environment Variables**
4. **Deploy**

The application will automatically handle:
- Database connections
- Image processing and optimization
- Content safety checks
- User authentication and authorization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
