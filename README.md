# Literary Animal Atlas — Web Programming II
##Live link
https://literary-animal-atlas.onrender.com
# Literary Animal Atlas — Web Programming II

Corrected Node.js homework using the professor's `05-Animal names` dataset from `Databases for Homeworks.zip`. The three original UTF-8 tab-separated files are included unchanged in `data/`. The dataset describes animal names created by István Fekete, his novels and their relationships. Original source counts: 200 animals, 37 novels, 55 connections. Numeric source IDs and Hungarian text are preserved; MongoDB also creates its own `_id`.

## Run locally (Windows VS Code Git Bash)

1. Stop the old application with Ctrl+C. Extract this ZIP into a **new folder**. Open the `literary-animal-atlas` directory in VS Code.
2. Run `npm install`. Copy your previous `.env` into this new project (do not upload it). Alternatively run `cp .env.example .env` and configure it manually.
3. In `.env`, change only the database name portion of the Atlas `MONGO_URI` from `/library_homework` to `/animal_homework` (before any `?` query). Change the session database portion of `SESSION_MONGO_URI` from `/library_sessions` to `/animal_sessions`. Keep the actual Atlas hostname and username, and use your current database password. URL-encode special characters in the password. Set `CREATORS` to both real names and Neptun codes. Use fresh private database, session and admin credentials; previous screenshots exposed them. `ADMIN_USERNAME=admin` and `ADMIN_PASSWORD` (8–72 bytes) are used by the seed script. Generate a session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
4. If you previously had `querySrv ECONNREFUSED`, add `USE_PUBLIC_DNS=true` to `.env`. Otherwise omit it or use false. This switches Node's DNS resolvers to Google and Cloudflare. Save the file.
5. Run `npm run seed` once. Expected message: `Seed complete: 200 animals, 37 novels, 55 connections processed.` It uses Mongoose upserts, keeps existing records and resets the designated existing admin's password if it is already an admin. It never removes the old library database. Re-running can restore deleted original records; do not use seeding as an everyday startup command.
6. Run `npm start` and open http://localhost:3000.

## Architecture and assignment mapping

The project continues the seminar PDF chapter 7b authentication example (pp. 74–82): Express, EJS, MVC, Mongoose, bcrypt, dotenv, express-session and connect-mongo. Routes and middleware: `routes/mainRouter.js`; controller: `controllers/mainController.js`; schemas: `models/`; views: `views/`; app/session setup: `app.js`; CSS: `public/css/style.css`.

| Menu | Visitor | Registered visitor | Admin |
|---|---|---|---|
| Mainpage, Database, Contact | yes | yes | yes |
| Login, Registration | yes | no | no |
| Messages, Graph | no | yes | yes |
| CRUD | no | no | yes |
| Logout | no | yes | yes |

- Database: Mongoose queries the three collections; EJS displays the original fields and resolves the animal/novel relationship IDs to names and titles.
- Contact: Mongoose validation and saved messages; newest first with timestamp on Messages.
- Authentication: bcrypt hashes passwords; sessions stored in MongoDB; route-level role checks; CSRF tokens on POST forms.
- Graph: Mongoose aggregation counts animals by species; Chart.js horizontal bar chart. It updates after CRUD changes.
- CRUD: admin may create, read, edit and delete animals. Source IDs remain immutable when editing. Deletion of a linked animal is prevented to preserve the professor's original relationship data. Test deletion on a new animal (e.g. ID 201).
- Responsive design: Bootstrap 5.3.3 and custom CSS; free Bootstrap framework, custom theme rather than a downloaded standalone template. Hero photo is loaded from Unsplash; Chart.js 4.4.7 and Bootstrap are loaded via CDN. Source photo URL is in CSS. Verify whether lecturer accepts a custom Bootstrap theme or requires a named downloaded template.

## Test before deployment

Check database counts 200/37/55 on fresh import, sample Hungarian names, both student names in footer, invalid contact submissions, valid messages and timestamp ordering, registration, login and logout, restricted pages when logged out, graph counts, admin create/edit/delete of ID 201, rejection of duplicate IDs, refusal to delete linked records. Remove test records when done. Test mobile navigation.

## GitHub and Render

Professor requires public GitHub, at least five genuine incremental project states, and clearly attributable work by both students. Use each student's own account and real Git author name. Do not fabricate previous commits. Before pushing, check `git status` and `git check-ignore .env`; never commit `.env`, passwords or `node_modules`. Confirm the lecturer permits public redistribution of the supplied dataset; if needed arrange a permitted data import method.

Create a Render Node web service from the repository. Build: `npm install`; start: `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, `SESSION_MONGO_URI`, `SESSION_SECRET`, `CREATORS` in Render environment variables. Render supplies PORT. The Atlas data seeded locally is already online; use the same application database URI. Configure Atlas Network Access for Render's outbound IP ranges where possible. If you must use a broad IP rule for the course, use a dedicated least-privilege database account and strong password, and remove access when finished. Do not put secrets in `render.yaml` or GitHub. Test the public HTTPS URL.

## Documentation and submission

At least 10 pages of PDF, with actual screenshots and detailed descriptions of implementation locations. Include project and GitHub URLs, each member's genuine contributions, theme explanation, and the access information requested by the professor. Arrange safe dedicated access rather than sharing personal Google/account passwords; confirm an acceptable method with the professor. Each member submits their PDF individually to Teams, filename `Name-NeptunCode.pdf`. Only documentation is submitted there.

This corrected source archive is not the final submission: runtime testing against your Atlas, actual group commits, Render deployment and final documentation are still required.
