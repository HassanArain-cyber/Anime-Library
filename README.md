# Anime Library

**[Open the live Anime Library](https://anime-library-gamma.vercel.app)**

A responsive, offline-capable personal anime organizer. Every new browser starts with an empty collection. No personal collection is bundled. Records and uploaded images are stored on the device in IndexedDB.

Online suggestions use the public Jikan API. Offline manual entry, editing, deletion, recycle bin, image uploads, search and JSON backup work after the app has been opened online and the service worker has installed. Remote artwork is cached when successfully loaded, subject to browser storage limits. No automatic device sync. Export backups regularly.

For GitHub Pages: Settings → Pages → Deploy from a branch → main → /(root) → Save. For installation use the browser menu → Install app / Add to Home Screen. Never commit personal backup files to this public repository.

## Importing other lists
Use Tools → Import anime / backup. Supports JSON arrays and common nested anime lists; CSV with Title, Rating, Characters headers; and TXT with one title per line or `Title | Rating | Characters`. Review the preview and select entries before importing. Enable optional online lookup for missing metadata (exact title matches only). Existing records are skipped, not overwritten. Ratings retain their source scale when supplied. Import and local edits remain available offline after app caching.
