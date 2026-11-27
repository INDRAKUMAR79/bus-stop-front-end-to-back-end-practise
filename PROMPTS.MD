# Project Prompts

All user prompts from this session in chronological order, followed by a consolidated specification prompt.

## Individual Prompts

### 1. Frontend Singapore Bus Arrival Application
```text
1. Build me a Singapore based bus application that tracks real time bus arrival times include search bar to input bus stop code for quick access to arrival data and favorites functionality.
2. Build just the front-end for now, I will establish an API connection later.
```

### 2. Serverless LTA DataMall v3 Connection
```text
1. add a serveress connection that pulls data from LTA's data mall using the following end points:

# Next buses at a stop (v3, the current version; refreshes every 20 seconds):
https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=04121
# To ask about one service only, add &ServiceNo=7

# Every request needs the header:  AccountKey: <LTA_ACCOUNT_KEY>
2. store this in /api at project root level (not the src file)
3. include a /health.ts and /busarrival.ts within the same subfolder
4. Do not hardcode any key, I will input them manually
```

### 3. Fix Vercel Deployment Build Errors
```text
There are errors on vercel deployment. Fix the errors:
[Vercel build log showing npm ERESOLVE conflict: dev esbuild@"^0.25.0" vs peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0]
```

### 4. Collate Prompts
```text
collate all prompts
```

### 5. Save Prompts to PROMPTS.MD
```text
collate all prompts into PROMPTS.MD
```

---

## Consolidated Specification Prompt

```text
Build a full-stack Singapore bus arrival application (SG BusTime) that tracks real-time bus arrival times, includes a search bar to input a 5-digit bus stop code (or road/stop name) for quick access to arrival data, and supports saving favorite stops. Add a serverless API connection stored in /api at the project root level (outside src) containing /api/health.ts and /api/busarrival.ts that pulls data from LTA DataMall v3 (https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=04121, with optional &ServiceNo=7, refreshing every 20 seconds) using the AccountKey header read from process.env.LTA_ACCOUNT_KEY without hardcoding any keys, and ensure all dependencies resolve cleanly for Vercel deployment.
```
