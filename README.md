# Lehlehka Labs

A web application designed to support expectant mothers throughout
pregnancy by bringing useful pregnancy-related information and everyday
organization tools together in one place.

**Live Demo:** https://lehlehka-labs.vercel.app/\
**Repository:** https://github.com/Flex379/Lehlehka-Labs

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Application Architecture](#application-architecture)
- [State Management and Data
  Fetching](#state-management-and-data-fetching)
- [Forms and Validation](#forms-and-validation)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [My Role and Contributions](#my-role-and-contributions)
- [Team Collaboration](#team-collaboration)

---

## About the Project

Lehlehka Labs is a team-developed web application focused on making the
pregnancy journey more organized and convenient. The application brings
together features intended to help users manage personal information,
follow pregnancy-related content, and keep important everyday
information in one place.

The project was built as part of a collaborative development process.
The team worked with a modern React and Next.js stack, integrated the
frontend with a REST API, and organized the codebase around reusable
components and separated application responsibilities.

## Key Features

The application includes the following functional areas:

- **User authentication** --- registration, login, and access to
  authenticated areas.
- **User profile** --- a personal area for viewing and managing
  profile information.
- **Onboarding** --- an initial setup flow that helps new users
  provide the information needed to personalize their experience.
- **Pregnancy-related content** --- informational content and
  application sections designed around the pregnancy journey.
- **Personalized experience** --- user-specific information made
  available through authenticated application flows.

> The exact feature set may evolve as the application is developed. Some
> functionality may require a valid account or backend availability.

## Tech Stack

### Core

- **[Next.js](https://nextjs.org/)** --- React framework using the App
  Router.
- **[React](https://react.dev/)** --- component-based user interface
  development.
- **[TypeScript](https://www.typescriptlang.org/)** --- static typing
  and improved maintainability.

### Data and State Management

- **[TanStack Query](https://tanstack.com/query/latest)** ---
  server-state management, asynchronous data fetching, caching, and
  synchronization.
- **[Zustand](https://zustand.docs.pmnd.rs/)** --- lightweight
  client-side state management.
- **[Axios](https://axios-http.com/)** --- HTTP client for
  communication with the backend REST API.

### Forms and Validation

- **[Formik](https://formik.org/)** --- form state management.
- **[Yup](https://github.com/jquense/yup)** --- schema-based form
  validation.

### UI and Styling

- **CSS Modules** --- component-scoped styling.
- **[Swiper](https://swiperjs.com/)** --- touch-friendly sliders and
  carousels.
- **[React Day Picker](https://react-day-picker.js.org/)** --- date
  selection interfaces.
- **[React Hot Toast](https://react-hot-toast.com/)** --- user
  feedback and notifications.

### Development and Collaboration

- **Git and GitHub** --- version control and code collaboration.
- **Vercel** --- deployment and hosting.
- **Figma** --- interface design and design handoff.
- **Swagger / OpenAPI** --- API documentation and endpoint reference.
- **Trello** --- task organization and team coordination.

## Application Architecture

The application is built with the **Next.js App Router**. Routes,
layouts, and page-level UI are organized within the `app/` directory.

The frontend communicates with the backend through HTTP requests to a
REST API. API communication is kept separate from presentation
components where appropriate, making it easier to maintain and reuse
request logic.

The application uses two complementary state-management approaches:

- **Server state** is handled with TanStack Query. It is suitable for
  asynchronous data, caching, loading states, and keeping data
  synchronized with the backend.
- **Client state** is handled with Zustand when state needs to be
  shared across client-side components or preserved during user
  interactions.

This separation helps keep remote API data and local interface state
independent.

## State Management and Data Fetching

### TanStack Query

TanStack Query is used for managing data received from the backend. It
provides a consistent approach to:

- Fetching remote data.
- Caching query results.
- Tracking loading and error states.
- Updating or invalidating cached data after relevant operations.
- Keeping server data synchronized across the interface.

### Zustand

Zustand is used for client-side state that does not need to be managed
as remote server data. It provides lightweight shared stores and allows
components to access or update shared state without extensive prop
drilling.

### Axios

Axios is used as the HTTP client for REST API communication. Keeping API
request logic in dedicated modules helps separate networking concerns
from UI components.

## Forms and Validation

Formik and Yup are used together to manage forms and validate user
input.

- Formik handles form values, submission, and validation integration.
- Yup defines validation schemas and validation rules.

This approach helps keep form behavior predictable and validation rules
reusable.

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/) --- use a version compatible with the
  project dependencies.
- npm --- included with Node.js.
- Git.

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/Flex379/Lehlehka-Labs.git
    ```

2.  Navigate to the project directory:

    ```bash
    cd Lehlehka-Labs
    ```

3.  Install dependencies:

    ```bash
    npm install
    ```

4.  Create the environment file:

    ```bash
    touch .env.local
    ```

    On Windows, you can create `.env.local` manually in the project
    root.

5.  Add the environment variables supplied by the project team or
    backend documentation. See [Environment
    Variables](#environment-variables).

6.  Start the development server:

    ```bash
    npm run dev
    ```

7.  Open <http://localhost:3000> in your browser.

## Environment Variables

The application may require environment variables to connect to the
backend and configure API access.

Create a `.env.local` file in the root directory and add the variable
names and values provided by the project maintainers.

Example structure:

```env
# Add the environment variables required by the project here.
# Use the exact names and values supplied by the team.
```

**Important:**

- Do not commit `.env.local` or other files containing secrets.
- Do not expose private backend credentials in client-side variables.
- Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser
  and must never contain secrets.
- For deployment, configure the required variables in the hosting
  provider's environment settings.

The exact variable names are intentionally not listed here because they
must match the current backend and project configuration.

## Available Scripts

---

Command Description

---

`npm run dev` Starts the Next.js development
server.

`npm run build` Creates an optimized production
build.

`npm run start` Starts the production server. Run
after building the application.

`npm run lint` Runs ESLint to check the codebase.

---

## Project Structure

The project follows the Next.js App Router convention. The main
directories are organized by responsibility.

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

Additional directories and files may be present depending on the current
implementation. Refer to the repository for the complete and up-to-date
structure.

## Development Workflow

The project is developed collaboratively using Git and GitHub.

The general workflow includes:

1.  Tasks are discussed and divided among team members.
2.  Developers work on separate branches.
3.  Changes are committed and pushed to GitHub.
4.  Pull Requests are opened for review.
5.  Code is reviewed before changes are merged into the shared branch.
6.  The application is checked through the development or deployment
    environment.

This workflow helps reduce integration issues and encourages consistent
code quality.

## My Role and Contributions

**Role:** Team Lead\
**Team size:** 8 developers

As a Team Lead, I contributed to both the technical implementation and
the team's development workflow.

My responsibilities and contributions included:

- **Profile page** --- independently developed the user profile
  interface and its related functionality.
- **Onboarding flow** --- implemented the onboarding pages and the
  initial user setup experience.
- **Routing** --- worked on application routing and navigation logic.
- **Authentication** --- contributed to the application's
  authentication flow and related logic.
- **Code review** --- reviewed 60+ Pull Requests, helping maintain
  code quality and consistency across the codebase.
- **Team coordination** --- supported the Scrum Master with task
  coordination and communication within the development team.

This role provided practical experience in building production-oriented
frontend features, collaborating through Pull Requests, reviewing
teammates' code, and coordinating development in a team environment.

## Team Collaboration

Lehlehka Labs was developed by a team of eight. The project involved
coordinating parallel tasks, integrating contributions from multiple
developers, and maintaining a shared codebase.

GitHub Pull Requests were used to discuss and review changes. Figma was
used as the design reference, while API documentation helped the
frontend team integrate with backend functionality.

---

## Links

- **Live Application:** https://lehlehka-labs.vercel.app/
- **GitHub Repository:** https://github.com/Flex379/Lehlehka-Labs
