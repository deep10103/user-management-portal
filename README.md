# Net Square Task — Full-Stack Profile Management Application

A production-grade, secure, and modern web application for user registration, profile management, file uploads, and automated document generation.

---

## 💻 Tech Stack & Architecture

This project is built using the **MERN stack** (with Vite replacing Create React App for better performance) to provide a robust, scalable, and responsive application.

### Frontend
- **React 18** (via **Vite**): Chosen for lightning-fast HMR and optimized production builds.
- **React Router v6**: For declarative client-side routing and layout management.
- **Axios**: Configured with interceptors for seamless JWT injection and global 401 error handling.
- **Vanilla CSS**: Custom design system featuring dark mode, glassmorphism, and responsive CSS Grid/Flexbox layouts without the bloat of heavy UI libraries.
- **React Hot Toast**: For accessible, animated notification popups.

### Backend
- **Node.js + Express.js**: Lightweight, fast, and unopinionated backend framework.
- **MongoDB Atlas + Mongoose**: Cloud-hosted NoSQL database with strict schema validation at the ODM layer.
- **JSON Web Tokens (JWT)**: Stateless, secure authentication strategy.
- **Multer**: For robust multipart/form-data parsing and file upload handling.
- **Express-Validator**: Middleware for declarative request validation.
- **PDFKit & docx**: Server-side document generation libraries for exporting user data.

---

## ✅ Features Checklist

### 1. Authentication
- [x] Register page: username + password (with confirm password validation).
- [x] Login page: username + password.
- [x] JWT issued on login/register and stored securely in `localStorage`.
- [x] Protected routes using a custom `PrivateRoute` wrapper.
- [x] Proper error messages for wrong credentials, duplicate username, and token expiration.

### 2. Personal Details Form (Dashboard)
- [x] Form fields: Full Name, Date of Birth, Email, Mobile Number, Address.
- [x] File upload constraint: JPG, PNG, PDF only.
- [x] File upload constraint: Maximum 5MB file size limit.
- [x] Validation enforced on **both** frontend and backend.
- [x] Saves all text data + file reference metadata to MongoDB.
- [x] Real-time success/error toast feedback to the user.

### 3. Document Generation
- [x] **Download PDF**: Generates a professionally formatted PDF containing the user's profile data (via `pdfkit`).
- [x] **Download DOCX**: Generates a Microsoft Word document containing the user's profile data (via `docx`).
- [x] Both buttons trigger direct browser downloads without exposing static server paths.

### 4. Profile Page
- [x] View all saved profile information in a read-only grid.
- [x] Toggle to "Edit" mode to update profile details or upload a new document.
- [x] Change password feature (requires verification of the old password).

### 5. Quality & Security Requirements Met
- [x] All API errors handled gracefully with proper HTTP status codes (400, 401, 404, 409, 500).
- [x] Input validation on backend using `express-validator` and regex.
- [x] `.env.example` provided with all required keys (no actual secrets committed).
- [x] Clean, consistent code style with meaningful variable/function names.
- [x] No hardcoded secrets anywhere.
- [x] CORS configured properly.
- [x] `uploads/` folder correctly ignored in `.gitignore` (using `.gitkeep`).
- [x] JSON payload size limited to prevent DoS attacks.
- [x] Strict MIME type **and** file extension validation to prevent file spoofing.

---

## 🛠️ Prerequisites

Before you begin, ensure you have met the following requirements:
* **Node.js**: Version 18.x or higher installed.
* **npm**: Usually installed alongside Node.js.
* **MongoDB Atlas Account**: A free cluster set up at [MongoDB Atlas](https://cloud.mongodb.com/). You will need your connection string.

---

## 🚀 Local Setup Instructions

Follow these explicit steps to get the project running locally from scratch.

### 1. Clone the Repository
```bash
git clone <repository-url>
cd net-square-task
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   * Copy the example environment file:
     ```bash
     cp .env.example .env
     ```
   * Open `.env` and fill in your actual secrets:
     ```env
     PORT=5000
     MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/net-square-task
     JWT_SECRET=generate_a_random_long_string_here
     CLIENT_URL=http://localhost:5173
     ```
   * *Note: Ensure your MongoDB Atlas Network Access is set to allow your IP address (or `0.0.0.0/0` for testing).*
4. Start the backend server:
   ```bash
   npm run dev
   ```
   *You should see "Server running on port 5000" and "MongoDB Connected".*

### 3. Frontend Setup
1. Open a **new terminal window** and navigate to the frontend directory from the project root:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will start on `http://localhost:5173`.*

### 4. Usage
Open your browser and navigate to `http://localhost:5173`. Register a new account to begin!

---

## 📡 API Endpoints List

All API endpoints are prefixed with `/api`. Protected routes require an `Authorization` header in the format `Bearer <token>`.

| Method | Path | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| **POST** | `/auth/register` | ❌ | Registers a new user. Expects `username` and `password`. Returns JWT. |
| **POST** | `/auth/login` | ❌ | Authenticates a user. Expects `username` and `password`. Returns JWT. |
| **GET** | `/profile` | 🔒 Yes | Fetches the current user's profile details. |
| **PUT** | `/profile` | 🔒 Yes | Updates profile details and handles `multipart/form-data` file uploads. |
| **PUT** | `/profile/change-password` | 🔒 Yes | Updates user password. Expects `oldPassword` and `newPassword`. |
| **GET** | `/documents/pdf` | 🔒 Yes | Generates and streams a PDF containing the user's profile data. |
| **GET** | `/documents/docx` | 🔒 Yes | Generates and sends a DOCX file containing the user's profile data. |
| **GET** | `/health` | ❌ | Simple health check endpoint to verify server status. |

---

## 📂 Folder Structure Overview

```text
net-square-task/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── middleware/      # JWT auth and Multer upload middlewares
│   │   ├── models/          # Mongoose schemas (User.js)
│   │   └── routes/          # Express route controllers (auth, profile, documents)
│   ├── uploads/             # Directory for user-uploaded files
│   ├── .env.example         # Template for environment variables
│   ├── index.js             # Express application entry point
│   └── package.json         # Backend dependencies and scripts
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance configuration
│   │   ├── components/      # Reusable React components (PrivateRoute)
│   │   ├── pages/           # Main page components (Login, Dashboard, etc.)
│   │   ├── App.jsx          # Root component and router definitions
│   │   ├── index.css        # Global CSS design system and variables
│   │   └── main.jsx         # React DOM rendering entry point
│   ├── index.html           # HTML template
│   ├── package.json         # Frontend dependencies and scripts
│   └── vite.config.js       # Vite configuration and API proxy
│
└── README.md                # Project documentation
```

---

## 🌍 Deployment Notes

If you plan to deploy this application to production:

1. **Frontend**:
   - Change the `baseURL` in `frontend/src/api/axios.js` from `/api` to your actual deployed backend URL (e.g., `https://api.yourdomain.com/api`).
   - Run `npm run build` to generate static assets in the `dist/` folder.
   - Deploy the `dist/` folder to a static host like Vercel, Netlify, or AWS S3.

2. **Backend**:
   - Set the `CLIENT_URL` environment variable to your deployed frontend URL to ensure CORS allows requests.
   - Use a process manager like PM2 to run `index.js` instead of `nodemon`.
   - Ensure the server has write permissions for the `uploads/` directory, or ideally, replace the local Multer disk storage with an AWS S3/Cloudinary storage engine for ephemeral environments (like Heroku or Render).

---

## 🔮 Known Limitations & Future Improvements

1. **Local File Storage**: Currently, files are uploaded to the local `backend/uploads/` directory. If deployed to a serverless or ephemeral host (like Render or Heroku), these files will be lost on restart. **Improvement**: Integrate an S3-compatible cloud storage solution.
2. **Token Storage**: JWTs are currently stored in `localStorage`, which is susceptible to XSS attacks. **Improvement**: Move JWT storage to `HttpOnly` secure cookies.
3. **Password Reset**: There is no "Forgot Password" flow via email. **Improvement**: Implement a secure password reset token flow using a service like SendGrid or Nodemailer.
4. **State Management**: React state is managed locally in components. While sufficient for this scale, a global state manager (Zustand or Redux) might be useful as the app grows.
