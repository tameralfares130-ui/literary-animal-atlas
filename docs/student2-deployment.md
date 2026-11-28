# Literary Animal Atlas — Web Programming II

AI-assisted proposed Student 2 improvements, based on GitHub commit `15f2203ba5fea3ca87b4dea6b1a953c9a81a873d`. This supplemental guide does not replace the original repository README. The three original TSV files were verified byte-for-byte against the remote Git blob hashes in the preparation copy.

## Run locally

Node.js 22 or newer and npm are required. Run `npm install`. Copy `.env.example` to `.env`. Set the Atlas connection URI, a long random session secret, and both names and Neptun codes in `CREATORS`. Set `SESSION_MONGO_URI` only if sessions use a different database. Use an existing seeded database only with the team owner's consent. For a fresh, separate test database, configure `ADMIN_USERNAME` and `ADMIN_PASSWORD` and run `npm run seed`; this script may reset an existing admin password, so never run it on a shared database without agreement. Run `npm start` and open `http://localhost:3000`. Never commit `.env`.

## Architecture

Express routes: `routes/mainRouter.js`; MVC controller: `controllers/mainController.js`; Mongoose models: `models/`; EJS templates: `views/`; session and server: `app.js`; theme: `public/css/style.css` and Bootswatch Flatly 5.3.3. The application preserves the seminar chapter 7b authentication approach with bcrypt and MongoDB sessions. Original dataset: 200 animals, 37 novels, 55 connections. Database page displays all three collections. Registered users can see Messages and Graph; administrators can manage animals. Contact submissions are validated server-side. Linked animals cannot be deleted.

## Five proposed Student 2 contributions (AI-assisted; not yet committed)

1. Messages: search, matching count, clear empty states while retaining descending order and UTC timestamps.
2. Graph: totals, top 10/20/all selectors, numerical data table and graceful fallback when Chart.js is unavailable.
3. CRUD: search by ID/name/species, counts, named deletion confirmation, responsive controls.
4. Responsive design: Flatly theme, navigation accessibility, mobile CSS, aligned contact form validation, automated tests and manual checklist.
5. Render: production environment settings, health endpoint and public smoke-test script.

## Tests

`npm test` runs isolated controller, authorization and data integrity checks with in-memory stand-ins. All nine passed in the preparation environment. These are not database integration tests. `npm run smoke -- https://YOUR-SERVICE.onrender.com` verifies public pages, guest restrictions and 404/health responses after deployment. Complete `tests/manual-checklist.md` against a real instance, including all three roles, CRUD with a temporary unlinked record, graph changes and mobile rendering. Do not claim a live test until it has actually run.

## Deployment

Connect the original repository to Render after reviewing and committing the changes. The `render.yaml` blueprint selects a free Node web service, installs dependencies with `npm install`, starts `npm start`, and checks `/health`. Set MONGO_URI privately, configure CREATORS, and let Render generate SESSION_SECRET. If a separate Atlas session database is needed, add SESSION_MONGO_URI in the Render dashboard. Do not commit credentials. Ensure Atlas network access is configured for the service and use least-privilege database access. Seed only if the database is empty and explicitly authorized.

## Sources

Course: Dr. Zoltán Subecz, Web-programming-2 Seminar - Node.js, chapter 7b (pp. 74–82), and Web-Programming II – Seminar – Homework – NodeJS assignment. Original repository: https://github.com/tameralfares130-ui/literary-animal-atlas. Theme: https://bootswatch.com/flatly/ (MIT). Chart.js: https://www.chartjs.org/. Render Blueprint: https://render.com/docs/blueprint-spec. The original hero image URL is in CSS.

## Outstanding

The GitHub integration was unable to create a branch (403) and a direct clone could not resolve github.com from the preparation environment. Render and Atlas were not connected. Actual commits, a real deployment, online testing, student identity/footer and screenshots remain unverified. Keep the original repository history and review the AI-assisted work before committing under the correct account. Final PDF must be updated with genuine screenshots, actual contribution attribution, URL and instructor-approved private evaluation access.
