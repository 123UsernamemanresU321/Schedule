# Timetable Pro

Timetable Pro is a static, offline-ready school timetable web app. It runs on GitHub Pages with zero build steps and stores edits locally.

## Features
- Week and Today views with live slot highlighting and progress tracking.
- Click-to-edit timetable with subject, room, teacher, notes, and custom colors.
- Local storage persistence, JSON import/export, and reset to defaults.
- Search and filter, hide free periods, and duplicate day tools.
- Light or dark themes with system preference support.
- Print-friendly weekly grid and offline caching via Service Worker.

## How to run locally
1. Open `index.html` directly in a browser, or serve the folder locally for Service Worker support.
2. Optional local server:
   - Python 3: `python3 -m http.server 8000`
   - Then visit `http://localhost:8000`

## Deploy to GitHub Pages
1. Push the project files to a GitHub repository.
2. In GitHub, go to **Settings** -> **Pages**.
3. Under **Build and deployment**, select `Deploy from a branch`.
4. Choose the branch (for example `main`) and `/root` directory.
5. Save. GitHub Pages will publish the site in a few minutes.

## Data format
Exports include `timetable`, `subjectColors`, and `preferences` in a single JSON file.
