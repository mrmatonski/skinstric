# Skinstric Clone

A Next.js clone of [skinstric-wandag.vercel.app](https://skinstric-wandag.vercel.app/) — AI skin analysis flow with name/location capture, camera or gallery upload, and demographic results.


## End of Day report

Google Doc (viewable link): [Skinstric Clone — End of Day Report](https://docs.google.com/document/d/1d4emeWWgMHiinzK5Ow1qx28JHTZc8gAB3Jj0S0zR9qc/edit?usp=sharing)

Also available as markdown in-repo: [`EOD_REPORT.md`](./EOD_REPORT.md).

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
