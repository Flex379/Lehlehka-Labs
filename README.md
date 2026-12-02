# Lehlehka Labs

A web application designed to support expectant mothers throughout pregnancy by bringing pregnancy-related information and everyday organization tools together in one place.

**Live Demo:** https://lehlehka-labs.vercel.app/  
**Repository:** https://github.com/Flex379/Lehlehka-Labs

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Application Architecture](#application-architecture)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Forms and Validation](#forms-and-validation)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Deployment](#deployment)

---

## About the Project

Lehlehka Labs is a web application focused on making the pregnancy journey more organized and convenient. It brings together user-focused features and pregnancy-related content in a single interface.

The application is built with Next.js, React, and TypeScript. It communicates with a backend through a REST API and uses dedicated tools for server-state management, client-side state, form handling, and validation.

The codebase is organized around reusable UI components and separated application responsibilities to support maintainability and further development.

## Key Features

The application includes the following functional areas:

- **User authentication** — registration, login, and access to authenticated areas.
- **User profile** — a personal area for viewing and managing profile information.
- **Onboarding** — an initial setup flow for collecting the information needed to configure a user's experience.
- **Pregnancy-related content** — informational content and application sections focused on the pregnancy journey.
- **Personalized experience** — user-specific information made available through authenticated application flows.

> The available functionality may evolve as the application is developed. Some features may require a valid account and an available backend service.

## Tech Stack

### Core

- **[Next.js](https://nextjs.org/)** — React framework using the App Router.
- **[React](https://react.dev/)** — component-based user interface development.
- **[TypeScript](https://www.typescriptlang.org/)** — static typing and improved maintainability.

### State Management and Data Fetching

- **[TanStack Query](https://tanstack.com/query/latest)** — asynchronous server-state management, caching, and synchronization.
- **[Zustand](https://zustand.docs.pmnd.rs/)** — lightweight client-side state management.
- **[Axios](https://axios-http.com/)** — HTTP client for communication with the backend REST API.

### Forms and Validation

- **[Formik](https://formik.org/)** — form state management and submission handling.
- **[Yup](https://github.com/jquense/yup)** — schema-based validation.

### UI and Styling

- **CSS Modules** — component-scoped styling.
- **[Swiper](https://swiperjs.com/)** — touch-friendly sliders and carousels.
- **[React Day Picker](https://react-day-picker.js.org/)** — date selection interfaces.
- **[React Hot Toast](https://react-hot-toast.com/)** — toast notifications and user feedback.

### Development Tools and Services

- **Git and GitHub** — version control and source-code collaboration.
- **[Vercel](https://vercel.com/)** — application hosting and deployment.
- **[Figma](https://www.figma.com/)** — interface design and design handoff.
- **[Swagger / OpenAPI](https://swagger.io/)** — API documentation.
- **[Trello](https://trello.com/)** — task organization and project coordination.

## Application Architecture

The application uses the **Next.js App Router** to organize routes, layouts, and page-level UI.

The frontend communicates with the backend through a REST API. API request logic is separated from presentation where appropriate, helping keep components focused on rendering and user interaction.

The application separates different types of state:

- **Server state** is managed with TanStack Query. It represents data retrieved from the backend and supports caching, loading and error states, and synchronization.
- **Client state** is managed with Zustand. It is intended for UI and application state that needs to be shared between client-side components.

This separation helps avoid mixing remote API data with local interface state.

## State Management

### TanStack Query

TanStack Query is used to manage asynchronous data received from the backend. Its responsibilities include:

- Fetching remote data.
- Caching query results.
- Tracking loading and error states.
- Updating or invalidating cached data after relevant operations.
- Keeping server data synchronized with the interface.

### Zustand

Zustand provides lightweight shared client-side state. It allows components to read and update shared state without passing props through multiple component levels.

It is suitable for state that belongs to the client interface rather than data that should be fetched and synchronized with the backend.

## API Integration

The application uses **Axios** to send HTTP requests to the backend REST API.

Keeping API communication in dedicated modules helps separate networking logic from UI components and makes request functions easier to reuse.

The API integration is based on the backend contract and its API documentation. Requests that require authentication must use the authentication mechanism configured by the application.

For endpoint details, request parameters, and response schemas, refer to the project's API documentation supplied by the backend team.

## Forms and Validation

Formik and Yup are used together to manage forms and validate user input.

- **Formik** manages form values, submission, and form state.
- **Yup** defines validation schemas and validation rules.

Using a validation schema helps keep form rules structured and consistent.

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/) — use a version compatible with the project dependencies.
- npm — included with Node.js.
- Git.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Flex379/Lehlehka-Labs.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Lehlehka-Labs
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create an `.env.local` file in the project root.

   On Windows, create the file manually if the `touch` command is unavailable.

5. Add the environment variables required by the backend and application configuration. See [Environment Variables](#environment-variables).

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

The application may require environment variables to connect to the backend and configure API access.

Create an `.env.local` file in the root directory and add the variable names and values provided by the project configuration or backend documentation.

Example:

```env
# Add the environment variables required by the application.
# Use the exact names and values specified by the project configuration.
```

**Important:**

- Do not commit `.env.local` or files containing secrets.
- Do not expose private backend credentials in client-side variables.
- Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser and must not contain private secrets.
- For deployment, configure the required variables in the hosting provider's environment settings.

The exact variable names are not listed here because they should match the current application and backend configuration.

## Available Scripts

| Command         | Description                                                       |
| --------------- | ----------------------------------------------------------------- |
| `npm run dev`   | Starts the Next.js development server.                            |
| `npm run build` | Creates an optimized production build.                            |
| `npm run start` | Starts the production server. Run after building the application. |
| `npm run lint`  | Runs ESLint to check the codebase.                                |

## Project Structure

The project follows the Next.js App Router convention. The main directories are organized by responsibility.

```text
Lehlehka-Labs/
├── app/                  # Routes, pages, layouts, and route handlers
├── components/           # Reusable UI components
├── public/               # Static assets
├── types/                # Shared TypeScript types and interfaces
├── package.json          # Dependencies and npm scripts
├── next.config.*         # Next.js configuration
└── tsconfig.json         # TypeScript configuration
```

Additional directories and files may be present depending on the current implementation. Refer to the repository for the complete and up-to-date structure.

## Development Workflow

The project uses Git and GitHub for version control and collaborative development.

A typical development workflow includes:

1. A task is selected and clarified.
2. A dedicated branch is created for the change.
3. The implementation is committed and pushed to GitHub.
4. A Pull Request is opened for discussion and review.
5. Changes are reviewed before being merged into the shared branch.
6. The application is checked in the development or deployment environment.

This workflow supports parallel development and helps maintain consistency across the codebase.

## Deployment

The application is deployed using **Vercel**.

To configure a deployment:

1. Import the GitHub repository into Vercel.
2. Configure the required environment variables in the project's Vercel settings.
3. Select the appropriate framework and build settings. Vercel generally detects Next.js automatically.
4. Deploy the application.
5. Check the deployment logs and verify the application after deployment.

For production deployments, ensure that all required environment variables are configured for the Production environment.

---

## Links

- **Live Application:** https://lehlehka-labs.vercel.app/
- **GitHub Repository:** https://github.com/Flex379/Lehlehka-Labs
