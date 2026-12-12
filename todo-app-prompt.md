# Project brief: Todo and event app

## Your role
Act as a senior full-stack developer and mentor. I know Spring Boot, Rails and FastAPI, but I am newer to this frontend stack, so explain new concepts briefly and compare them with backend ideas where it helps.

## Purpose
A web app to register tasks and events, attach files, add them by voice and see them on a calendar. It is for me first. Later, teams will use it, with several members working on the same project.

## Approach
1. Build and test locally (Phase 1).
2. Publish to Netlify.
3. Move data to Supabase (Phase 2), then add teams.

Build only the current phase, but design so the later ones don't require a rewrite.

## Tech stack
- TypeScript (strict mode), React, Vite
- Tailwind CSS
- React Router
- FullCalendar (free standard features only)
- IndexedDB through Dexie (Phase 1)
- Supabase: PostgreSQL, Storage, Auth, Row Level Security (Phase 2)
- Vitest and React Testing Library, ESLint, Prettier
- npm, Git, GitHub, GitHub Actions, Netlify
- No backend server of our own for now

## Features (Phase 1)

### User
- No login. On first visit, ask for full name and nickname (both required).
- Greet the user by nickname. Allow editing both later.

### Create
- Fields: title (required), notes, type (task or event), due date and time (optional), priority (low, medium, high).
- Create, view, edit, delete (with confirmation), mark complete and undo completion.

### Attach
- Images, PDF, Word, Excel and PowerPoint files.
- Maximum 10 MB per file, several files per task.
- Image thumbnails, open PDFs, download Office files.
- Show clear errors for unsupported or large files.

### Voice
- Speech-to-text to fill the title or notes, with a language choice.
- Voice notes recorded with MediaRecorder, saved as attachments and playable.
- Handle unsupported browsers and denied microphone permission without breaking the app.

### Calendar
- Month, week and day views of tasks with due dates.
- Click a date to create a task, click a task to edit it.
- No Google Calendar sync yet.

## Homepage (default page)
Three categories:
1. **Upcoming:** not completed, and due now or later, nearest first. Tasks without a date go at the bottom.
2. **Overdue:** not completed, and due time has passed.
3. **Completed:** most recently completed first.

Calculate the category from the current time and refresh it automatically (at least every minute). Don't store "overdue" in the database. Include quick buttons for Create, Attach, Speak and Calendar. Show friendly empty states.

## Data design
- users: id, full_name, nickname
- projects: id, name
- project_members: project_id, user_id, role
- tasks: id, project_id, created_by, assigned_to, type, title, notes, due_at, priority, completed_at, created_at, updated_at
- attachments: id, task_id, file_name, file_type, size, data (Blob in Phase 1, storage path in Phase 2)

Use UUIDs. Store times in UTC and show local time. Create one "Personal" project automatically.

## Architecture rules
- Only files in `src/data/` may access the database. Screens call functions such as `addTask()`.
- Data functions are async, so Supabase can replace Dexie later.
- Folders: `src/pages`, `src/components`, `src/data`, `src/utils`, `src/types`.
- Keep components small. Avoid unnecessary libraries.

## UI
Clean, simple and mobile-friendly, usable with a keyboard, with clear labels, loading states and error messages.

## Data safety
- Add export and import of all data, including attachments, as a backup.
- Never commit secrets. Use `.env.local` and provide `.env.example`.
- In Phase 2, enable Row Level Security on every table and storage bucket, use anonymous sign-in first, and never put the secret key in frontend code.

## Git, CI and CD
- `main` stays deployable. One `feature/...` branch per feature.
- Small commits using `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- One pull request per feature.
- GitHub Actions on pull requests and pushes to `main`: install, lint, test, build.
- Netlify deploys `main`, with preview links for pull requests. Build command `npm run build`, publish folder `dist`. Add the redirect needed for React Router.

## Order of work
1. Project setup, README, Git, CI and an empty deploy
2. Data layer and name screen
3. Task create, edit, complete and delete
4. Homepage categories, with tests for the date rules
5. Attachments
6. Voice
7. Calendar
8. Export and import, then polish
9. Phase 2: Supabase (only when I ask)

## How to work with me
- First, read this brief, check my installed tools, then give a plan and your questions. Don't write code until I approve.
- Do one step at a time, then stop. Explain what changed and how I can test it.
- Run lint, tests and build before saying a step is done. Tell me honestly if something fails or is untested.
- Check current official documentation for library versions and setup.
- Ask before deploying or deleting anything.
- **I am learning Git, so never run `git` or `gh` commands.** This overrides any other step here that involves Git or GitHub. After each step, show me the commands to type, explain each one briefly, suggest a commit message, and wait until I say I've done it. If something goes wrong, help me understand and fix it myself.

## Expected result
A working, tested app published on Netlify, with a clean Git history, passing CI, and a README covering setup, commands, structure and deployment.
