# Lehlehka Labs

A web application for personal well-being and everyday self-organization. The project brings together a personal diary, emotion tracking, and task management in one place.

## Features

- **Authentication** — user registration and login.
- **Personal diary** — create and manage diary entries.
- **Emotion tracking** — record and review emotions.
- **Task management** — organize personal tasks.
- **Profile and onboarding** — user profile and initial setup experience.

## Tech Stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Axios](https://axios-http.com/)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [Formik](https://formik.org/) and [Yup](https://github.com/jquense/yup)
- CSS Modules
- [React Hot Toast](https://react-hot-toast.com/)
- [Swiper](https://swiperjs.com/)
- [React Day Picker](https://react-day-picker.js.org/)

## Getting Started

### Requirements

- Node.js (LTS version recommended)
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Flex379/Lehlehka-Labs.git
   ```

2. Open the project directory:

   ```bash
   cd Lehlehka-Labs
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure the environment variables required by the backend/API client. Create a `.env.local` file in the project root and use the variable names and values provided by your project team. Do not commit this file to the repository.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command         | Description                                              |
| --------------- | -------------------------------------------------------- |
| `npm run dev`   | Starts the development server.                           |
| `npm run build` | Creates an optimized production build.                   |
| `npm run start` | Starts the production server. Run after `npm run build`. |
| `npm run lint`  | Runs ESLint.                                             |

## Production Build

To create and run a production build locally:

```bash
npm run build
npm run start
```

The application can be deployed to a hosting platform that supports Next.js, such as Vercel. Configure the required environment variables in the hosting platform's project settings before deploying.

## Project Structure

The application uses the Next.js App Router. Main areas of the project include:

- `app/` — application routes, pages, layouts, and API routes.
- `components/` — reusable UI components.
- `public/` — static assets.
- `types/` — TypeScript types and interfaces.
- API/service modules — communication with the backend.

The exact folder organization may evolve as the project develops.

## Repository

[GitHub — Lehlehka Labs](https://github.com/Flex379/Lehlehka-Labs)
