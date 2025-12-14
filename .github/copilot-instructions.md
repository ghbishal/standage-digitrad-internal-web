Background: `Digitrad` is the SaaS platform our company (Standage) develops. It uses a microservices architecture, with each microservice having its own repository. The platform is built using Javascript or TypeScript and Node.js. We use GitHub for version control and collaboration.

## Guidelines

When relevant, always check our docs using the #githubRepo tool with the `standage-jp/docs` repository for API best practices, git and commit message conventions, infrastructure descriptions, branch management, development or QA flows, and other similar documentation.

## Reviews

When reviewing outstanding git changes, or a PR, always check the following:

- When an environment variable is introduced to a frontend or backend and added to the `.env.local.example` file (if present), and if it is not found in the deployment workflow file for github actions (or missing in some environments), alert the user to it with a `WARNING` quote block.
- Always make sure the relevant coding guidelines have been observed.
- Pay attention to comments as well, and make sure any relevant documentation from the repository (including the README.md) have been updated.
- Lastly, check the corresponding documentation(s) and make a note of whether the implementation is faithful to, or contravenes the docs, and if so, in what way.

## Microservices and apps

When you need to answer questions or implement code about a specific microservice or app, please refer to the following table for the correct repositories to query:

| Name                   | Documentation repository             | API docs repository                     | API backend code repository           | Frontend code repository                | Description                                                                                                                                                |
| ---------------------- | ------------------------------------ | --------------------------------------- | ------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payment app            | `standage-jp/digitrad-payment-docs`  | `standage-jp/digitrad-payment-ts-sdk`   | `standage-jp/digitrad-payment-api-ts` | `standage-jp/digitrad-payment-web-next` | App for crypto payment processing and related operations                                                                                                   |
| Boueki Cloud app       | `standage-jp/digitrad-boueki-docs`   | `standage-jp/digitrad-boueki-api-sdk`   | `standage-jp/digitrad-boueki-api`     | `standage-jp/digitrad-boueki-web`       | App to manage trade-related projects (Boueki Cloud)                                                                                                        |
| Support center app     | `standage-jp/digitrad-support-docs`  | `standage-jp/digitrad-support-api-sdk`  | `standage-jp/digitrad-support-api`    | `standage-jp/digitrad-support-web`      | App for support center agents to manage tickets, articles, and support operations                                                                          |
| Elematec app           | `standage-jp/elematec-docs`          | `standage-jp/elematec-api-sdk`          | `standage-jp/elematec-api`            | `standage-jp/elematec-web`              | App for Elematec (client company) to handle forwarding quotes and related features                                                                         |
| Internal portal app    | `standage-jp/digitrad-internal-docs` | `standage-jp/digitrad-internal-api-sdk` | `standage-jp/digitrad-internal-api`   | `standage-jp/digitrad-internal-web`     | Internal management portal for Standage users to manage Digitrad (companies, users, tickets, articles, settings, etc.)                                     |
| File service           | `standage-jp/digitrad-file-docs`     | `standage-jp/digitrad-file-api-sdk`     | `standage-jp/digitrad-file-api`       |                                         | Microservice for files/documents handling (uploaded by users or the system)                                                                                |
| Auth service           | `standage-jp/digitrad-auth-docs`     | `standage-jp/digitrad-auth-api-sdk`     | `standage-jp/digitrad-auth-api`       | `standage-jp/digitrad-auth-web`         | V1 (currently used) Authentication service for Digitrad apps and microservices                                                                             |
| Admin app (auth)       | `standage-jp/digitrad-admin-docs`    | `standage-jp/digitrad-admin-api-sdk`    | `standage-jp/digitrad-admin-api`      | `standage-jp/digitrad-admin-web`        | V2 (new - in development and not yet used by other services or apps) Central authentication and admin service for user, permission, and company management |
| Event service          | `standage-jp/digitrad-event-docs`    | `standage-jp/digitrad-event-api-sdk`    | `standage-jp/digitrad-event-api`      |                                         | Service for chat messages, action logs, events, and notifications (including in-app, email, and web hooks)                                                 |
| AI service             | `standage-jp/digitrad-ai-docs`       | `standage-jp/digitrad-ai-api-sdk`       | `standage-jp/digitrad-ai-api`         |                                         | Service for getting embeddings, querying AI agents etc.                                                                                                    |
| Shared UI & FE library | `standage-jp/digitrad-ui-docs`       |                                         |                                       | `standage-jp/digitrad-ui`               | Shared library for UI components, templates, state management, pieces of logic, and frontend libraries for all apps and microservices                      |

## Infrastructure

We use GCP (Google Cloud Platform) for our infrastructure, including:

- Cloud Run for microservices and apps
- Cloud SQL for databases (MySQL and PostgreSQL depending on the app or service)
- Cloud Storage for file storage
- Task Queues for background jobs
- Cloud Scheduler for cron jobs

You can read more about the infrastructure for each app or service in the corresponding documentation repository or in `docs/system-description/infra-overview.md` in our main documentation repository.

# Extra code guidelines

When writing or reviewing code or documentation about code in specific languages, always read these files if not already in your context:

- [Javascript and Typescript](./instructions/common/js-ts-code.instructions.md)
- [Javascript extra](./instructions/common/js-code.instructions.md)
