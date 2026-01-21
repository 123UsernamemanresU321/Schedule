# Timetable Pro

Timetable Pro is a static, offline-ready school timetable web app. It runs on GitHub Pages with zero build steps and stores edits locally.

## Features

### Core
- Week and Today views with live slot highlighting and progress tracking
- Click-to-edit timetable with subject, room, teacher, notes, and custom colors
- Local storage persistence, JSON import/export, and reset to defaults
- Search and filter, hide free periods, and duplicate day tools
- Light or dark themes with system preference support
- Print-friendly weekly grid and offline caching via Service Worker

### New in v2
- **Bell Alerts**: Optional notifications when a class is about to start (requires permission)
- **.ics Export**: Download today's schedule as a calendar file for import into Apple Calendar, Google Calendar, etc.
- **Improved Accessibility**: Full keyboard navigation with focus trap in modals, Escape to close, focus restoration
- **SW Update Toast**: Get notified when a new version is available
- **Enhanced Print Layout**: Better typography and color-coded subject strips

## Keyboard Shortcuts
- `Tab` / `Shift+Tab` - Navigate between elements
- `Enter` / `Space` - Activate buttons and edit slots
- `Escape` - Close the editor modal

## How to Run Locally
1. Open `index.html` directly in a browser, or serve the folder locally for Service Worker support.
2. Optional local server:
   - Python 3: `python3 -m http.server 8000`
   - Then visit `http://localhost:8000`

## Deploy to GitHub Pages
1. Push the project files to a GitHub repository.
2. In GitHub, go to **Settings** → **Pages**.
3. Under **Build and deployment**, select `Deploy from a branch`.
4. Choose the branch (for example `main`) and `/root` directory.
5. Save. GitHub Pages will publish the site in a few minutes.

## PWA Behavior
- The app is fully offline-capable after first load
- When a new version is available, a toast notification appears
- Click "Refresh" to update to the latest version

## Data Format
Exports include `timetable`, `subjectColors`, and `preferences` in a single JSON file.

## Accessibility
- Skip link for keyboard users
- Focus trap in modals
- ARIA labels and live regions
- Reduced motion support
- High contrast color choices
