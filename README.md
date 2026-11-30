# NEXUS

NEXUS is a browser-based networking prototype for people looking for collaborators, co-founders, and mentors. It includes a network feed, community goals, profiles, and a messaging interface.

## Run locally

The app has no build step or package dependencies. From the repository root, start a static server:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173` in a browser.

## Current limitations

- Data is stored in browser `localStorage`; it is not shared across browsers or devices.
- Sign-in is a local demo and is not secure authentication. Do not use real passwords or sensitive information.
- Chat messages are stored locally and do not reach other users. Real multi-user chat requires a backend.

This project is a prototype, not a production-ready service.
