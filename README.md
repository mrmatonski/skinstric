# Skinstric Clone

A Next.js clone of [skinstric-wandag.vercel.app](https://skinstric-wandag.vercel.app/) — AI skin analysis flow with name/location capture, camera or gallery upload, and demographic results.

## Run locally

```bash
cd ~/Desktop/skinstric-clone
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing — Discover A.I. / Take Test (GSAP hover animations) |
| `/testing` | Name → city form → Phase One API |
| `/result` | Camera permission modal or gallery upload → Phase Two API |
| `/camera` | Camera setup tips |
| `/camera/capture` | Live webcam capture + analyze |
| `/select` | A.I. analysis category diamond grid |
| `/summary` | Demographics (race / age / sex) with confidence dial |

## APIs used (same as original)

- `skinstricPhaseOne` — submit name + location
- `skinstricPhaseTwo` — analyze face image (base64)
