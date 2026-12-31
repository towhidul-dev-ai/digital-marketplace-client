# PixelMart — Client

A modern digital-product marketplace frontend built with **Next.js**, **React**, and **TypeScript**. PixelMart provides public product discovery and product detail pages alongside role-based dashboards for buyers, sellers, and administrators.

> **Project status:** Under active development. Available pages and API capabilities depend on the routes currently registered by the backend.
>
> PixelMart Live Website:

https://digital-marketplace-client.vercel.app

Backend API:

https://digital-marketplaces-server.vercel.app

## Contents

- [Overview](#overview)
- [Core experiences](#core-experiences)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Authentication and API requests](#authentication-and-api-requests)
- [Available scripts](#available-scripts)
- [Deployment](#deployment)
- [Development notes](#development-notes)

## Overview

The client is the customer-facing web application for PixelMart. It communicates with the PixelMart Express API and uses Better Auth for sign-in and session management.

The application is designed around three account roles:

- **Buyer** — discovers products, purchases digital products, accesses purchases and downloads, and submits eligible reviews.
- **Seller** — manages product listings and seller information, and views seller-related marketplace activity.
- **Admin** — manages marketplace users, seller applications, products, orders, and moderation workflows.

Role access must always be enforced by the backend. Hiding a page or button in the client is a user-experience measure, not an authorization boundary.

## Core experiences

### Public marketplace

- Homepage with featured products and marketplace content.
- Product discovery and product detail pages.
- Public seller profiles, where enabled by the API.
- Sign-in and registration.

### Buyer dashboard

- Buyer overview and account profile.
- Purchase history and order details.
- Access to eligible digital downloads.
- Reviews for products the buyer is eligible to review.

### Seller dashboard

- Seller overview and product management.
- Product creation, editing, and archiving.
- Seller profile management.
- Sales, earnings, and review views when the corresponding backend APIs are enabled.

### Admin dashboard

- Marketplace overview.
- User and role management.
- Seller application management.
- Product moderation.
- Order, payment, and review administration where supported by the backend.

## Technology stack

| Area | Technology |
|---|---|
| Framework | Next.js App Router |
| UI library | React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Authentication client | Better Auth React client |
| Icons | lucide-react |
| Animation | Framer Motion |
| Notifications | Sonner |
| Charts | Recharts |
| Date utilities | date-fns |
| API communication | Fetch API |

The exact versions are managed in `package.json` and `package-lock.json`.

## Project structure

The following is a conceptual view of the main application areas. Individual files may differ as the project evolves.

```text
src/
├── app/
│   ├── (auth)/              # Sign-in and registration pages
│   ├── (dashboard)/         # Role-based dashboard pages
│   └── (root)/              # Public marketplace pages
├── components/
│   ├── home/                # Homepage sections
│   ├── layout/              # Shared navigation and footer components
│   └── ...                  # Reusable UI components
├── lib/
│   ├── auth-client.ts       # Better Auth client configuration
│   ├── admin-api.ts         # Admin API helpers, if present
│   ├── seller-api.ts        # Seller API helpers
│   └── ...                  # Other API and utility modules
├── types/                   # Shared TypeScript types
└── ...
```

## Getting started

### Prerequisites

- Node.js **20.9 or later** (recommended for the installed Next.js generation).
- npm.
- A running PixelMart backend, either locally or at a deployed URL.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the client project root. Use the backend URL that matches the environment you are running.

**Local development:**

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Production:**

```env
NEXT_PUBLIC_API_URL=https://YOUR-BACKEND-DOMAIN
```

For the deployed PixelMart backend currently referenced by this project, the URL is:

```env
NEXT_PUBLIC_API_URL=https://digital-marketplaces-server.vercel.app
```

Do not add `/api` to this value when the API helper adds `/api/...` to individual request paths.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Create a production build

```bash
npm run build
```

To run the production build locally:

```bash
npm run start
```

## Environment variables

| Variable | Required | Description |
|---|---:|---|
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express backend. This value is exposed to the browser, so it must never contain a secret. |

The client does **not** need the MongoDB connection string, Better Auth secret, GitHub client secret, or Gemini API key. Those belong on the server only.

## Authentication and API requests

The client uses Better Auth for session-based authentication. The frontend API helpers should include cookies when calling the backend, for example:

```ts
await fetch(`${API_URL}/api/buyer/overview`, {
  method: "GET",
  credentials: "include",
  cache: "no-store",
  headers: {
    Accept: "application/json",
  },
});
```

The Better Auth client should use the same backend base URL as `NEXT_PUBLIC_API_URL` when the authentication server is hosted separately from the frontend.

### Production cookie considerations

The client and API currently use separate Vercel hostnames. This is a cross-site authentication setup and can be affected by browser third-party-cookie restrictions. `credentials: "include"` is necessary for credentialed fetch requests, but it does not override browser cookie policies. The backend must also issue compatible secure cookie attributes and allow the exact frontend origin through CORS.

For a more robust production setup, consider using a same-site custom-domain arrangement or a same-origin reverse proxy. Validate cookie creation and transmission in the browser's Network and Application panels after deployment.

### Role-based access

The client may use the signed-in user's role to decide which dashboard to show. However, every protected operation must also be checked by the backend using the current user record and session. Never rely only on client-side role checks.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create an optimized production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |

## Deployment

The client is deployed separately from the Express backend.

1. Push the client changes to the connected Git repository.
2. In the frontend hosting project's environment settings, set `NEXT_PUBLIC_API_URL` to the public backend origin.
3. Ensure the backend's `FRONTEND_URL` and Better Auth trusted origins contain the exact deployed frontend origin, including `https://` and without an extra path or trailing slash.
4. Redeploy the frontend after changing environment variables because `NEXT_PUBLIC_*` values are incorporated into the client build.
5. Test sign-in, sign-out, session persistence, and protected dashboard requests in a fresh browser session.

## Development notes

- Keep the API base URL in one place where practical and avoid hardcoding production URLs throughout components.
- Keep shared TypeScript response and request types in `src/types/`.
- Keep role-aware UI logic readable, but enforce permissions on the server.
- Do not expose server-only environment variables through `NEXT_PUBLIC_*`.
- Do not commit `.env.local`, authentication cookies, access tokens, or API keys.
- When changing endpoint paths or response shapes, update the corresponding API helper and TypeScript types together.

## License

Add the repository's chosen license here before distributing the project publicly.
