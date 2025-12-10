# Meetup Clone

A small frontend-only Meetup-like clone demonstrating:
- Event listing, categories, search
- Join events (stored in localStorage)
- Login / Signup mock (stored in localStorage)
- View details modal with host/time/location/participants
- Voice assistant (SpeechRecognition) for quick commands
- Sticky navigation & responsive layout

## How to use
1. Place this project folder in your local web workspace.
2. Ensure images exist at:
   - `assets/logo.jpg`
   - `assets/event1.jpg`
   - `assets/event2.jpg`
   - `assets/stock/stock1.jpg`
   - `assets/stock/stock2.jpg`
   - `assets/stock/stock3.jpg`
   - `assets/icons/mic.png`
3. Open `index.html` in a modern browser (Chrome recommended for SpeechRecognition).
4. Click the logo to login/signup or view user details. Use the search or category bar to filter events.

## Voice assistant commands (try these)
- `Search design` — searches for events
- `Show category Tech` — filters by category
- `Join 3` — join event with id 3 (or say part of the event title)
- `Open Music Night` — open event details

## Notes
- This is a frontend-only mock. Authentication is not secure (localStorage).
- For production you'd integrate a backend API for auth/events.
