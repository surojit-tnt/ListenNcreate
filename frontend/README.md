# ListenNCreate frontend

A responsive ListenNCreate music archive interface built with React, Vite, and React Router.

## Routes

- `/` — redirects to sign-in.
- `/browse` — listener archive lounge and catalog.
- `/artist/workspace` — artist track upload and album creation workspace.
- `/auth/sign-in` — account sign-in.
- `/auth/sign-up` — listener or artist account creation.

## Backend integration

The frontend API client uses `VITE_API_BASE_URL` (defaults to `/api`) and sends cookies with requests. Vite proxies `/api` to `http://localhost:3000` during local development; set `API_PROXY_TARGET` to change that target.

The listener page loads tracks from `GET /api/music` and albums from `GET /api/music/album`. Selecting a track uses its returned `uri` for audio playback. Both catalog endpoints require a listener session. The artist workspace calls `POST /api/music/upload` (multipart fields `title` and `music`) and `POST /api/music/album` (JSON fields `title` and `musicIds`); both require an artist session. Artist uploads and albums shown in the workspace are limited to actions confirmed during the current page session because the backend has no endpoint to list an artist's library.

The account forms target `POST /api/auth/login` and `POST /api/auth/register`, mapping the Listener role to the backend's `user` role. Account submissions are gated by `VITE_AUTH_API_ENABLED`, which is false by default until the backend password handling is corrected.

The spotlight content and cover references come from the Stitch design export. The existing APIs don't provide spotlight metadata or cover art fields, so the page uses its editorial spotlight while track and album details come from the API.

## Backend security required before enabling auth

The current registration handler calculates a bcrypt hash but saves the original password. The login handler calls `bcrypt.compare` without `await`, so it does not wait for the password check before continuing. Fix both issues before setting `VITE_AUTH_API_ENABLED=true`. The backend also needs secure cookie settings and CORS configuration if the API is hosted on another origin.

