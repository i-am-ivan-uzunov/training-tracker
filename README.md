# Training Tracker — Gym Workout Tracker Mobile Application

**Training Tracker** is a cross-platform mobile application built with **React Native** and **Expo**, powered by **Supabase** for user authentication and cloud database persistence. The app allows athletes and gym enthusiasts to log training sessions, organize workouts by training focus, track personal records (PRs), monitor training statistics, and manage their user profile.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Core Features & Functional Guide](#core-features--functional-guide)
   - [Authentication & Persistent Session](#1-authentication--persistent-session)
   - [Home Screen, Filtering & Categorized Grouping](#2-home-screen-filtering--categorized-grouping)
   - [Create & Edit Workout (DD/MM/YYYY Stepper)](#3-create--edit-workout-ddmmyyyy-stepper)
   - [Workout Details & Deletion](#4-workout-details--deletion)
   - [Training Statistics](#5-training-statistics)
   - [Profile Management & Slide-Out Menu](#6-profile-management--slide-out-menu)
4. [Navigation Architecture](#navigation-architecture)
5. [Database & Backend Integration (Supabase)](#database--backend-integration-supabase)
6. [Installation & Running Locally](#installation--running-locally)
7. [Building the Android APK (EAS Build)](#building-the-android-apk-eas-build)

---

## Tech Stack

- **Framework:** React Native (Expo SDK)
- **Navigation:** React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`)
- **Backend & Auth:** Supabase Auth & Supabase REST API (`workouts` table)
- **Session Storage:** `expo-secure-store` (encrypted local token persistence)
- **UI & Icons:** React Native Core Components, `@expo/vector-icons` (`Ionicons`)
- **Build & Packaging:** Expo Application Services (`eas-cli` / EAS Build for Android `.apk`)

---

## Project Structure

```text
training-tracker/
├── assets/                     # App icons, splash screen, and adaptive icons
├── src/
│   ├── config/
│   │   └── supabase.js         # Supabase URL, Auth endpoint, REST endpoint, and anon key
│   ├── context/
│   │   └── AuthContext.js      # Authentication state, session persistence, and profile updates
│   ├── navigation/
│   │   └── AppNavigator.js     # Conditional Unauthenticated / Authenticated Stack navigators
│   ├── screens/
│   │   ├── LogInScreen.js          # User sign-in screen
│   │   ├── RegisterScreen.js       # New user registration screen
│   │   ├── HomeScreen.js           # Categorized workout feed, focus filter, and profile drawer
│   │   ├── WorkoutFormScreen.js    # Add / Edit workout form with DD/MM/YYYY date stepper
│   │   ├── WorkoutDetailsScreen.js # Detailed single-workout view with Edit and Delete actions
│   │   └── StatisticsScreen.js     # Aggregated workout analytics and focus breakdown
│   └── services/
│       └── workoutsApi.js      # CRUD API helpers (fetch, create, update, delete)
├── App.js                      # Root component wrapping AppNavigator in AuthProvider
├── app.json                    # Expo app configuration & Android package identifier
├── eas.json                    # EAS Build configuration for Android APK generation
├── package.json                # Project dependencies and scripts
└── README.md                   # Project documentation and functional guide
```

---

## Core Features & Functional Guide

### 1. Authentication & Persistent Session

- **Register (`RegisterScreen`):** Users create an account by entering their **Name**, **Email**, optional **Profile Photo URL**, **Password**, and **Confirm Password**. Input validation ensures required fields are filled and passwords match before submitting to Supabase Auth.
- **Log In (`LogInScreen`):** Registered users authenticate with their email and password. Clear error feedback is displayed on invalid credentials.
- **Session Persistence:** Upon successful login or registration, the access and refresh tokens are securely stored on the device using `expo-secure-store`. When the app is reopened, `AuthContext` automatically restores and validates the session so the user stays signed in without re-entering credentials.

### 2. Home Screen, Filtering & Categorized Grouping

- **Header & Quick Actions:** Displays a personalized greeting (`Welcome, <Name>!`), a slide-out menu button in the top-right header, and two primary action buttons: **`+ Add Workout`** and **`Statistics`**.
- **Focus Filter Bar:** A horizontal scrollable chip bar allows filtering workouts by training type (`All`, `Strength`, `Hypertrophy`, `Conditioning`, `Mobility`, as well as any custom focus values saved in the database).
- **Grouped Sections & Sorting:** Workouts are grouped under section headers by their `focus` category with dynamic session counters. Within each category, sessions are sorted chronologically from newest to oldest based on their `DD/MM/YYYY` date and record ID.
- **UX States:** Includes a loading indicator while fetching data, error state with a **`Retry`** button, pull-to-refresh (`RefreshControl`), and a clear empty state message when no workouts match the active filter.

### 3. Create & Edit Workout (`DD/MM/YYYY` Stepper)

- **Unified Form (`WorkoutFormScreen`):** Handles both creating a new workout and editing an existing workout depending on route parameters.
- **Structured `DD/MM/YYYY` Date Selector:** Instead of error-prone free-text date entry, users adjust **Day**, **Month**, and **Year** via `-` / `+` stepper controls (with automatic day-in-month clamping, e.g., February/30-day months) or use one-tap **`Today`** and **`Yesterday`** shortcuts.
- **Workout Fields:**
  - **Workout Title** (e.g., _Upper Body Strength_)
  - **Focus / Type** (e.g., _Strength_, _Hypertrophy_, _Conditioning_, _Mobility_)
  - **Date** (`DD/MM/YYYY`)
  - **Duration (minutes)**
  - **Main Exercise** (e.g., _Bench Press_, _Squat_)
  - **Top Weight (kg)**
  - **Personal Record (PR)** toggle switch
- **Immediate Sync:** Saving a new or edited workout persists the change in Supabase and navigates back to `Home`, immediately reflecting updated sorting and category grouping.

### 4. Workout Details & Deletion

- **Full Session Overview (`WorkoutDetailsScreen`):** Tapping any workout card on `Home` opens its full details, displaying title, focus badge, date, duration, main exercise, weight (`kg`), and PR status.
- **Edit Action:** Tapping **`Edit Workout`** opens `WorkoutFormScreen` pre-populated with the workout's existing values.
- **Delete Action with Confirmation:** Tapping **`Delete Workout`** prompts a native confirmation alert before sending a `DELETE` request to Supabase and returning the user to `Home`.

### 5. Training Statistics

- **Overview Metrics (`StatisticsScreen`):** Accessible via the **`Statistics`** button on `Home`, this screen dynamically calculates and displays:
  - **Total Workouts** logged
  - **Total Minutes** spent training
  - **Personal Records (PR)** count
  - **Top Weight (`kg`)** lifted across all sessions
- **Breakdown by Focus:** Lists each training focus category sorted by session frequency, showing total sessions and cumulative minutes per category, with pull-to-refresh support.

### 6. Profile Management & Slide-Out Menu

- **Animated Right Drawer:** Tapping the menu icon in the `Home` header opens an animated slide-out drawer displaying the user's avatar (or dynamically generated initials fallback), display name, and email address.
- **Edit Profile:** Users can tap **`Edit Profile`** inside the drawer to update their **Name** and **Profile Photo URL** in real time via Supabase Auth user metadata (`PUT /auth/v1/user`).
- **Log Out:** Tapping **`Log Out`** clears the stored session from `expo-secure-store`, signs out of Supabase Auth, and returns the app to the unauthenticated `LogIn` screen.

---

## Navigation Architecture

The app separates unauthenticated and authenticated flows at the root navigator level (`AppNavigator.js`):

- **Unauthenticated Stack (shown when `user` is `null`):**
  - `LogIn` — Sign in with existing credentials
  - `Register` — Create a new user account
- **Authenticated Stack (shown when `user` is signed in):**
  - `Home` — Main categorized workout list, filter bar, and profile drawer
  - `WorkoutDetails` — Detailed view of a selected workout
  - `WorkoutForm` — Create or edit a workout session
  - `Statistics` — Training analytics and focus breakdown

---

## Database & Backend Integration (Supabase)

- **Authentication:** Communicates with Supabase Auth (`/auth/v1/signup`, `/auth/v1/token`, `/auth/v1/user`, `/auth/v1/logout`) using the project API key and Bearer token.
- **Workouts CRUD (`src/services/workoutsApi.js`):**
  - `fetchWorkouts()` — `GET /rest/v1/workouts?select=*`
  - `createWorkout(payload)` — `POST /rest/v1/workouts`
  - `updateWorkout(id, payload)` — `PATCH /rest/v1/workouts?id=eq.<id>`
  - `deleteWorkout(id)` — `DELETE /rest/v1/workouts?id=eq.<id>`

---

## Installation & Running Locally

### Prerequisites

- Node.js (LTS recommended) and npm
- Expo Go app installed on an Android or iOS device (or an Android Emulator / iOS Simulator)

### Steps

1. **Clone the repository and navigate to the project directory:**
   ```bash
   git clone <your-repository-url>
   cd training-tracker
   ```
