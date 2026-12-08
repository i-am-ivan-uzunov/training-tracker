# Training Tracker — Gym Workout Tracker Mobile Application

> **Android APK Download:** [Download Training Tracker APK](https://expo.dev/artifacts/eas/NDAc5NmQRwO0VqzWB2SEI6iBUB7m8fSYrgxD2nIkdKY.apk)

**Training Tracker** is a cross-platform mobile application built with **React Native** and **Expo**, powered by **Supabase** for user authentication and cloud database persistence. The app allows athletes and gym enthusiasts to log training sessions, organize workouts by training focus, track personal records (PRs), monitor training statistics, and manage their user profile.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Core Features](#core-features)
4. [Navigation Architecture](#navigation-architecture)
5. [Database & Backend Integration (Supabase)](#database--backend-integration-supabase)
6. [Functional Guide](#functional-guide)
7. [Installation & Running Locally](#installation--running-locally)
8. [Building the Android APK (EAS Build)](#building-the-android-apk-eas-build)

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


Core Features
1. Authentication & Persistent Session

    Register (RegisterScreen): Users create an account by entering their Name, Email, optional Profile Photo URL, Password, and Confirm Password. Input validation ensures required fields are filled and passwords match before submitting to Supabase Auth.

    Log In (LogInScreen): Registered users authenticate with their email and password. Clear error feedback is displayed on invalid credentials.

    Session Persistence: Upon successful login or registration, the access and refresh tokens are securely stored on the device using expo-secure-store. When the app is reopened, AuthContext automatically restores and validates the session so the user stays signed in without re-entering credentials.

2. Home Screen, Filtering & Categorized Grouping

    Header & Quick Actions: Displays a personalized greeting (Welcome, <Name>!), a slide-out menu button in the top-right header, and two primary action buttons: + Add Workout and Statistics.

    Focus Filter Bar: A horizontal scrollable chip bar allows filtering workouts by training type (All, Strength, Hypertrophy, Conditioning, Mobility, as well as any custom focus values saved in the database).

    Grouped Sections & Sorting: Workouts are grouped under section headers by their focus category with dynamic session counters. Within each category, sessions are sorted chronologically from newest to oldest based on their DD/MM/YYYY date and record ID.

    UX States: Includes a loading indicator while fetching data, error state with a Retry button, pull-to-refresh (RefreshControl), and a clear empty state message when no workouts match the active filter.

3. Create & Edit Workout (DD/MM/YYYY Stepper)

    Unified Form (WorkoutFormScreen): Handles both creating a new workout and editing an existing workout depending on route parameters.

    Structured DD/MM/YYYY Date Selector: Instead of error-prone free-text date entry, users adjust Day, Month, and Year via - / + stepper controls (with automatic day-in-month clamping, e.g., February/30-day months) or use one-tap Today and Yesterday shortcuts.

    Workout Fields:

        Workout Title (e.g., Upper Body Strength)

        Focus / Type (e.g., Strength, Hypertrophy, Conditioning, Mobility)

        Date (DD/MM/YYYY)

        Duration (minutes)

        Main Exercise (e.g., Bench Press, Squat)

        Top Weight (kg)

        Personal Record (PR) toggle switch

    Immediate Sync: Saving a new or edited workout persists the change in Supabase and navigates back to Home, immediately reflecting updated sorting and category grouping.

4. Workout Details & Deletion

    Full Session Overview (WorkoutDetailsScreen): Tapping any workout card on Home opens its full details, displaying title, focus badge, date, duration, main exercise, weight (kg), and PR status.

    Edit Action: Tapping Edit Workout opens WorkoutFormScreen pre-populated with the workout's existing values.

    Delete Action with Confirmation: Tapping Delete Workout prompts a native confirmation alert before sending a DELETE request to Supabase and returning the user to Home.

5. Training Statistics

    Overview Metrics (StatisticsScreen): Accessible via the Statistics button on Home, this screen dynamically calculates and displays:

        Total Workouts logged

        Total Minutes spent training

        Personal Records (PR) count

        Top Weight (kg) lifted across all sessions

    Breakdown by Focus: Lists each training focus category sorted by session frequency, showing total sessions and cumulative minutes per category, with pull-to-refresh support.

6. Profile Management & Slide-Out Menu

    Animated Right Drawer: Tapping the menu icon in the Home header opens an animated slide-out drawer displaying the user's avatar (or dynamically generated initials fallback), display name, and email address.

    Edit Profile: Users can tap Edit Profile inside the drawer to update their Name and Profile Photo URL in real time via Supabase Auth user metadata (PUT /auth/v1/user).

    Log Out: Tapping Log Out clears the stored session from expo-secure-store, signs out of Supabase Auth, and returns the app to the unauthenticated LogIn screen.

Navigation Architecture

The app separates unauthenticated and authenticated flows at the root navigator level (AppNavigator.js):

    Unauthenticated Stack (shown when user is null):

        LogIn — Sign in with existing credentials

        Register — Create a new user account

    Authenticated Stack (shown when user is signed in):

        Home — Main categorized workout list, filter bar, and profile drawer

        WorkoutDetails — Detailed view of a selected workout

        WorkoutForm — Create or edit a workout session

        Statistics — Training analytics and focus breakdown

Database & Backend Integration (Supabase)

    Authentication: Communicates with Supabase Auth (/auth/v1/signup, /auth/v1/token, /auth/v1/user, /auth/v1/logout) using the project API key and Bearer token.

    Workouts CRUD (src/services/workoutsApi.js):

        fetchWorkouts(userId, accessToken) — GET /rest/v1/workouts?user_id=eq.<userId>&order=date.desc,id.desc

        createWorkout(payload, userId, accessToken) — POST /rest/v1/workouts (attaches user_id)

        updateWorkout(id, payload, userId, accessToken) — PATCH /rest/v1/workouts?id=eq.<id>&user_id=eq.<userId>

        deleteWorkout(id, userId, accessToken) — DELETE /rest/v1/workouts?id=eq.<id>&user_id=eq.<userId>

Functional Guide
Project Overview

    Application Name: Training Tracker

    Application Category / Topic: Fitness / Gym Workout Tracker

    Main Purpose: Helps athletes and gym-goers log workouts, group sessions by training focus, track personal records (PRs), view aggregated training statistics, and manage their profile in a cloud-backed mobile app.

User Access & Permissions

    Guest (Not Authenticated): Can access only LogIn and Register screens; protected app screens are not accessible without an active authenticated session.

    Authenticated User:

        Main sections / screens: Home (categorized workouts, focus filter, slide-out profile drawer) and Statistics (totals and focus breakdown).

        Details screens: WorkoutDetails (full session view).

        Create / Edit / Delete actions: Create new workout (WorkoutForm), edit existing workout (WorkoutForm), delete workout (WorkoutDetails with confirmation), and edit profile name/avatar photo URL from the slide-out drawer.

Authentication & Session Handling

    Authentication Flow:

        App starts and AuthContext initializes auth state.

        Authentication status is checked via stored tokens / Supabase session validation.

        On successful login or registration, tokens and user data are saved and AppNavigator switches to the authenticated stack (Home).

        On logout, stored tokens in expo-secure-store are cleared, Supabase sign-out runs, and navigation returns to LogIn.

    Session Persistence: Tokens are persisted locally via expo-secure-store and restored automatically on app restart so the user remains signed in without re-authenticating.

Navigation Structure

    Root Navigation Logic: AppNavigator.js conditionally renders the unauthenticated stack when user is null or the authenticated stack when a valid session exists.

    Main Navigation: Stack navigation (@react-navigation/native-stack) with Home, WorkoutDetails, WorkoutForm, and Statistics.

    Nested Navigation: Slide-out profile drawer / modal or edit profile flow accessible from Home alongside stack screen transitions.

List → Details Flow

    List / Overview Screen: HomeScreen displays workouts grouped by focus category with session counts, sorted newest to oldest (DD/MM/YYYY), filterable by focus chips, and refreshable via pull-to-refresh.

    Details Screen: Tapping a workout item navigates to WorkoutDetailsScreen and passes the selected workout / workout ID via route parameters (route.params) to display full session details and trigger Edit or Delete.

Data Source & Backend

    Backend Type: Real backend via Supabase (Supabase Auth + Supabase REST API on the workouts table).

    Data Operations (CRUD):

        Read (GET): Fetched on HomeScreen and StatisticsScreen via fetchWorkouts(user.id, accessToken) filtered by user_id with pull-to-refresh support.

        Create (POST): Created in WorkoutFormScreen via createWorkout(payload, user.id, accessToken) with user_id set to the authenticated user, then reflected on HomeScreen.

        Update / Delete (Mutation): Updated via updateWorkout(id, payload, user.id, accessToken) and deleted via deleteWorkout(id, user.id, accessToken), updating the list and UI state immediately after mutation.

Forms & Validation

    Forms Used: Login form (LogInScreen), Registration form (RegisterScreen), Create/Edit Workout form (WorkoutFormScreen), and Profile Edit form.

    Validation Rules:

        Email / Required fields: Required non-empty inputs before submitting authentication or workout forms.

        Workout title / numeric metrics: Required workout title and valid numeric values for duration/weight where applicable.

        Password (multiple rules): Required field with minimum length / confirmation match check against Confirm Password during registration.

Native Device Features

    Used Native Feature(s): expo-secure-store for encrypted local credential/session persistence on the device, plus optional profile photo URL / image selection if configured in your build.

    Usage Description: Keeps user sessions securely stored across app restarts and supports native device storage/UI behaviors on Android/iOS.

Typical User Flow

    User opens the app, registers or logs in, and lands on HomeScreen.

    User taps + Add Workout, enters workout details with the DD/MM/YYYY date stepper and PR toggle, and saves to Supabase.

    User filters by focus, opens a workout card to inspect WorkoutDetailsScreen, edits or deletes it, and checks StatisticsScreen for updated totals.

Error & Edge Case Handling

    Authentication errors: Displays clear error feedback when credentials are invalid or registration validation fails.

    Network or data errors: Handles loading and error states with a Retry action and RefreshControl pull-to-refresh.

    Empty or missing data states: Displays a clear empty state message when no workouts exist or match the active focus filter, and fallback initials when no profile photo is provided.

Installation & Running Locally
Prerequisites

    Node.js (LTS recommended) and npm

    Expo Go app installed on an Android or iOS device (or an Android Emulator / iOS Simulator)

Steps

    Clone the repository and navigate to the project directory:
    Bash

    git clone <your-repository-url>
    cd training-tracker

    Install dependencies:
    Bash

    npm install

    Configure environment variables / Supabase settings:
    Ensure your Supabase project URL and anon key are configured (via .env / EXPO_PUBLIC_ variables or src/config/supabase.js).

    Start the development server:
    Bash

    npx expo start

    Scan the QR code in the Expo Go app or press a for Android / i for iOS simulator.

Building the Android APK (EAS Build)

    Direct APK Link: [Download Android .apk](https://expo.dev/artifacts/eas/NDAc5NmQRwO0VqzWB2SEI6iBUB7m8fSYrgxD2nIkdKY.apk)

    Build Profile: Built with EAS Build (preview profile) as a standalone Android .apk package that can be downloaded and installed directly on an Android device.
