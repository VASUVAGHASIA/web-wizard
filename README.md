# Student Image Gallery – Upload & Moderation Platform

A web application enabling **students to upload images** and **admins to review and approve** them for a **public-facing gallery**.  
The system enforces **content safety, accessibility, privacy, and audit logging**, with a simple and intuitive workflow.

---

## ✨ Features

### 🎓 Student
- Upload JPEG/PNG/WebP images (≤ 10 MB) with caption, alt text, tags, license, and consent flag.
- Live preview, client-side validation, and progress bar.
- Dashboard with upload statuses: **Pending**, **Approved**, **Rejected**, **Flagged**.
- Edit or delete pending images.
- View rejection reasons and resubmit rejected items.

### 🛡️ Moderator/Admin
- Review queue with blind review by default.
- Approve, reject (with reason), or flag items.
- Bulk actions, search, filter by tags or dates.
- Audit log of all actions (who, what, when, from where).
- Optional AI pre-screening, duplicate detection, and watermarking.
- Role management, settings, and collection management.

### 🌍 Public Users
- Browse only **approved images** in a responsive gallery.
- Filter by tags, collections, and keyword search.
- Image detail modal: caption, alt text, license, uploader.
- Like and view counts (approved images only).
- Infinite scroll or pagination.

### ⚙️ System
- **Accessibility:** WCAG 2.1 AA compliance, alt text required.
- **Privacy:** EXIF stripped, no GPS data shown, consent stored.
- **Scalability:** Cloud storage (Cloudinary/S3) with CDN delivery.
- **Audit & Analytics:** Review times, approval ratios, top tags, logs exportable.
- **Security:** JWT-based auth, role-based access, rate limiting, password hashing.

---

## 🏗️ Architecture

- **Frontend:** React SPA (public gallery, student dashboard, admin console).
- **Backend:** Node.js / Express API with JWT authentication & RBAC.
- **Database:** MongoDB for users, images, collections, logs.
- **Storage:** Cloud (e.g., Cloudinary, AWS S3, Vercel Blob).
- **Deployment:** Vercel, Netlify, or any containerized hosting with CI/CD.
- **Optional:** Email/Push notifications for approvals/rejections.

---

## 📚 Requirements

### Functional
- Upload → Pending → Approve/Reject/Flag workflow.
- Role-based access (public, student, moderator, admin).
- Validation rules (caption ≤ 140 chars, alt text required, consent for faces).
- Audit logs for every moderation action.
- Public gallery only shows approved images.

### Non-Functional
- **Performance:** P50 page load < 2.5s on 4G.
- **Availability:** 99.5% uptime target.
- **Security:** HTTPS, JWT expiry 7 days, input validation.
- **Privacy:** Consent stored, EXIF stripped, no GPS exposed.
- **Scalability:** Start with 10k images & 1k DAU.
- **Maintainability:** Modular codebase, linting, testing, CI/CD ready.

---

## 🗂️ Data Model (Simplified)

- **User:** name, email, passwordHash, role, timestamps.
- **Image:** cloud `publicId`, URLs, caption, altText, tags, license, consent, status, uploader, metrics, timestamps.
- **Collection (optional):** title, description, cover, dates.
- **AuditLog:** actor, action, target, before/after, IP, UA, timestamps.
- **Like:** imageId, userId, createdAt.

---

## 🚀 API Endpoints (High-Level)

**Auth**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`

**Images**
- `GET /api/upload/signature` – signed params for direct cloud upload.
- `POST /api/images` – create pending record.
- `GET /api/images` – list approved (with filters).
- `GET /api/images/mine` – student’s uploads.
- `PATCH /api/images/:id` – edit pending meta.
- `DELETE /api/images/:id` – delete pending image.

**Admin**
- `GET /api/admin/review` – pending queue.
- `PATCH /api/admin/images/:id` – approve/reject/flag.
- `GET /api/admin/images/:id/uploader` – reveal uploader (logged).
- `GET /api/admin/audit-logs` – filter/export logs.
- `POST /api/admin/collections`

**Social**
- `POST /api/images/:id/like` / `DELETE /api/images/:id/like`

---

## 🎨 UI/UX Highlights

- **Public Gallery:** Masonry grid, filters, infinite scroll.
- **Student Dashboard:** Status badges (🟡 pending, 🟢 approved, 🔴 rejected, 🟠 flagged).
- **Admin Review Console:** Keyboard shortcuts, bulk actions, AI flags, duplicate warnings.
- **Accessibility:** Alt text required, keyboard navigation, ARIA support.

---

## 🔒 Security

- JWT in Authorization header.
- RBAC middleware (student, moderator, admin).
- Strong password hashing (bcrypt/argon2).
- MIME sniffing + cloud-side validation.
- Rate limiting (200 req/min per IP, stricter on uploads).
- Audit log for all admin actions.

---

## 🧑‍💻 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB instance (local or cloud)
- [pnpm](https://pnpm.io/) or [npm](https://www.npmjs.com/) for package management

### Installation

```sh
pnpm install
# or
npm install
# or
bun install
```

### Environment Setup

# Environment Variables Setup

Create a `.env` file in the root of your project and add the following variables:

```env
# JWT secret key for authentication
JWT_SECRET=your_jwt_secret_here

# MongoDB connection URI
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.ftkuibp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0

### Running Locally

```sh
pnpm dev
# or
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```sh
pnpm build
# or
npm run build
```

---

## 🧪 Testing

- Unit and integration tests can be added using [Jest](https://jestjs.io/) or [Vitest](https://vitest.dev/).
- Run tests with:

```sh
pnpm test
# or
npm test
```

---

## 📊 Analytics & Audit

- All moderation actions are logged for audit purposes.
- Analytics dashboard available for admins (review times, approval ratios, top tags).

---

## 🌱 Future Enhancements

- AI-powered content moderation.
- Advanced search and filtering.
- Notifications for approvals/rejections.
- Collection management and featured galleries.

---

## 👥 Stakeholders

- **Students:** Upload and showcase artwork.
- **Moderators/Admins:** Review, approve, and manage content.
- **Public Users:** Browse and appreciate student creations.
