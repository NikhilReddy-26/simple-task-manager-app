# Approach Document

## 1) Why I chose Python for backend

I chose Python with Flask because it is quick to develop, very readable, and ideal for small REST APIs.  
For this assignment, the focus is on clean logic and backend/frontend integration, not heavy infrastructure. Flask keeps the code short and easy to explain.

Key reasons:
- Fast setup for API endpoints.
- Clear syntax for request handling and validation.
- Good fit for in-memory data structures (list/dict).
- Easy to keep code modular even in a small project.

## 2) API structure design

I designed the API directly around the required user actions:

- `POST /tasks`  
  Creates a new task with `title` and `description`.
- `GET /tasks`  
  Returns tasks. It also accepts an optional query filter:
  - `status=pending`
  - `status=completed`
  - `status=all` (or no status)
- `PUT /tasks/<id>/complete`  
  Marks one task as completed.

Design decisions:
- Each task has `id`, `title`, `description`, `completed`.
- IDs are auto-incremented in memory.
- Basic input validation is added (title is required).
- Standard HTTP status codes are used:
  - `201` for create
  - `200` for successful fetch/update
  - `400` for invalid input/filter
  - `404` if task does not exist

This structure keeps endpoints simple and predictable while matching the assignment exactly.

## 3) Frontend state management approach

I used React `useState` and `useEffect` for local state management.

State managed in `App.jsx`:
- Form state: `title`, `description`
- Task lists: `pendingTasks`, `completedTasks`
- UI state: `loading`, `error`

Workflow:
- On page load, frontend fetches pending and completed tasks separately.
- On adding a task, frontend calls `POST /tasks` and then refreshes lists.
- On completing a task, frontend calls `PUT /tasks/:id/complete` and refreshes lists.

Why this approach:
- For a small app, local state is enough and keeps complexity low.
- No need for Redux or Context in this assignment.
- Easy to reason about and debug.

## 4) Improvements if I had more time

If I had more time, I would improve:

1. Persistent storage:
- Replace in-memory storage with SQLite/PostgreSQL so data survives restarts.

2. Better validation:
- Add stronger backend validation and consistent error response format.

3. Testing:
- Add unit tests for backend routes and React component behavior.

4. Better UX:
- Add edit/delete task features, success messages, and nicer empty/loading states.

5. Deployment:
- Dockerize backend/frontend and deploy (for example, Render/Netlify/Vercel).

6. Configuration:
- Move API base URL to environment variables for cleaner dev/prod setup.

Overall, the current solution prioritizes simplicity, clarity, and required functionality.
