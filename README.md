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
