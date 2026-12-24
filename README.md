<p align="center">
  <img src="assets/banner.svg" alt="The Archive banner" width="100%" />
</p>

<h1 align="center">The Archive</h1>

<p align="center">
  <em>A private library of links, organized by category.</em>
</p>

<p align="center">
  <a href="https://link-archive-f58e8.web.app"><img src="https://img.shields.io/badge/Live_Demo-link--archive--f58e8.web.app-8a6d3b?style=flat-square&labelColor=2a2118" alt="Live demo" /></a>
  <img src="https://img.shields.io/badge/PWA-installable-8a6d3b?style=flat-square&labelColor=2a2118" alt="PWA" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-8a6d3b?style=flat-square&labelColor=2a2118" alt="Firebase" />
  <img src="https://img.shields.io/badge/Vanilla-JavaScript-8a6d3b?style=flat-square&labelColor=2a2118" alt="Vanilla JavaScript" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-8a6d3b?style=flat-square&labelColor=2a2118" alt="MIT License" /></a>
</p>

---

## Overview

**The Archive** is a personal link library for people who save links across dozens of inboxes and then can never find them again.

Save any link once, file it under a category, and open it later from a single place — on desktop or mobile. Each user signs in with Google and gets a private archive backed by Cloud Firestore.

The interface follows a classic manuscript style: parchment tones, serif typography, thin ink borders, and line icons. No gradients, no clutter, no emoji.

---

## Features

- **Google Sign-In** — one click, no passwords to remember
- **Private by default** — Firestore security rules restrict every user to their own document
- **Category system** — create categories with a name and one of 60 line icons
- **Clickable links** — open in a new tab on desktop; hand off to the native app on mobile (YouTube, Instagram, Facebook)
- **Automatic YouTube titles** — pasted YouTube links get their title fetched via oEmbed
- **Installable PWA** — add to home screen or install as a desktop app; the app shell is cached by a service worker
- **Real-time persistence** — every change is written to Cloud Firestore immediately
- **Auto-deploy** — pushes to `main` deploy to Firebase Hosting through GitHub Actions

---

## Screenshots

| Home — category grid | Category — saved links |
|---|---|
| ![Home](assets/screenshots/home.png) | ![Category](assets/screenshots/category.png) |

| Sign in |
|---|
| ![Sign in](assets/screenshots/login.png) |

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Vanilla HTML, CSS, JavaScript |
| Auth | Firebase Authentication (Google provider) |
| Database | Cloud Firestore (`users/{uid}`) |
| Hosting | Firebase Hosting |
| PWA | Web App Manifest + Service Worker |
| CI/CD | GitHub Actions |

No frameworks, no build step, no bundler.

---

## Architecture

```mermaid
flowchart LR
    U["User"] -->|"HTTPS"| H["Firebase Hosting<br/>PWA shell"]
    H --> A["Firebase Auth<br/>Google Sign-In"]
    H --> F["Cloud Firestore<br/>users/{uid}"]
    H -.->|"deep link on mobile"| N["Native apps<br/>YouTube · Instagram · Facebook"]
```

Data lives in a single document per user:

```text
users/{uid}
├── categories: [{ id, name, icon }]
└── links:      [{ id, url, title, categoryId, createdAt }]
```

---

## Project structure

```text
link-archive/
├── .github/
│   └── workflows/
│       └── firebase-hosting-merge.yml
├── assets/
│   ├── banner.svg
│   ├── social-preview.svg
│   └── screenshots/
│       ├── home.png
│       ├── category.png
│       └── login.png
├── app.js
├── firebase.json
├── .firebaserc
├── .gitignore
├── icon.svg
├── index.html
├── LICENSE
├── manifest.json
├── README.md
├── service-worker.js
└── style.css
```

---

## Getting started

### 1. Run locally

```bash
git clone https://github.com/mdshafiulalamsagar/link-archive.git
cd link-archive
python3 -m http.server 8000
```

Open `http://localhost:8000`. A local server is required because Google Sign-In does not work from `file://`.

### 2. Connect your own Firebase project

1. Create a Firebase project and enable **Google** under Authentication → Sign-in method.
2. Create a **Cloud Firestore** database and publish these rules:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Copy your web app config into `app.js` (`firebaseConfig`).
4. Add `localhost` under Authentication → Settings → Authorized domains.

### 3. Deploy

```bash
firebase deploy --only hosting
```

Or simply push to `main` — the GitHub Actions workflow deploys automatically.

---

## PWA

The app ships with `manifest.json` and a service worker. On mobile use **Add to Home Screen**; on desktop Chrome or Edge use the install icon in the address bar.

The service worker caches the app shell and never caches Firebase requests, so authentication and data always stay live.

---

## Roadmap

- Search across all links
- Custom tags in addition to categories
- Notes on individual links
- Import / export as JSON
- Optional dark parchment theme

---

## License

Released under the [MIT License](LICENSE).

---

<p align="center">
  Built by <a href="https://github.com/mdshafiulalamsagar">MD. Shafiul Alam Sagar</a>
</p>