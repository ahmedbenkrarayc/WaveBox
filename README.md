# 🎵 MusicStream — Local Music Management & Player Application

## 📌 Project Overview

**MusicStream** is a web application built with **Angular** that allows users to manage, organize, and play local music files.  
The application relies on a clean Angular architecture using **services** with **RxJS** and/or **Signals** for reactive state management.

This project was developed in a pedagogical context with the goal of:
- Applying modern Angular best practices
- Managing local audio files on the client side
- Building a maintainable and scalable frontend architecture

---

## 🧩 Core Features

### 🎼 Track Management (CRUD)
Each track includes:
- Song title *(max 50 characters)*
- Artist name
- Optional description *(max 200 characters)*
- Automatic creation date
- Automatically calculated duration
- Music category (Pop, Rock, Rap, etc.)
- Optional cover image *(PNG, JPEG)*

### 📚 Main Pages
- **Library Page**
  - Full list of tracks
  - Search bar
  - Category filters
  - Drag & drop reordering
- **Track Page**
  - Detailed track view
  - Dedicated audio playback

### ▶️ Audio Player
- Play / Pause
- Next / Previous
- Volume control
- Progress bar
- Implemented using **HTMLAudioElement**

---

## 🗂️ Data Management & Persistence

### 🔐 Track Metadata
- Managed using **json-server**
- Acts as a local REST API mock

### 💾 Audio Files & Images
- Stored on the client using **IndexedDB**
- Implemented with **Dexie.js**
- Suitable for handling large files efficiently

### 📏 Constraints
- Maximum audio file size: **10 MB**
- Supported audio formats:
  - MP3
  - WAV
  - OGG
- Supported image formats:
  - PNG
  - JPEG

---

## 🏗️ Architecture & Services

### Main Services
- **AudioPlayerService**
  - States: `playing`, `paused`, `buffering`, `stopped`
  - Controls: play, pause, next, previous, volume, progress
  - Reactive state using `BehaviorSubject` or `Signals`

- **TrackService**
  - Full CRUD operations
  - States: `loading`, `success`, `error`
  - Communicates with `StorageService`

- **StorageService**
  - Unified persistence interface
  - Handles read/write errors
  - Abstracts storage logic (json-server / IndexedDB)

---

## 🧪 Validation & Error Handling

- Reactive form validation
- Character limits enforcement
- Audio and image format validation
- Upload and storage error handling
- UI error messages based on application state

---

## 🛠️ Technical Stack

- **Angular 17+**
- **TypeScript**
- **RxJS / Observables**
- **Angular Signals**
- **Reactive Forms**
- **Lazy-loaded Routing**
- **Dexie.js (IndexedDB)**
- **json-server**
- **Tailwind CSS / Bootstrap**
- **Docker (bonus)**

---

## 🐳 Docker (Bonus)

The project includes a **Docker** setup allowing:
- Running the Angular application
- Running `json-server`
- Easy local setup without manual configuration

> Docker images are used only for the development environment.

---

## 🚀 Installation & Running the Project

### Prerequisites
- Node.js
- Docker & Docker Compose

### Run with Docker
```bash
docker-compose up --build
```

### Run without Docker
```bash
npm install
npm run start
```

```bash
npx json-server --watch db.json
```

---

## ✅ Performance Criteria Met

- Fully functional CRUD operations
- Clean Angular architecture
- State management with RxJS / Signals
- Lazy loading implemented
- Complete validation & error handling
- Code follows Angular & TypeScript standards