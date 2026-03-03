# Task Manager (Full Stack Intern Assignment)

A simple full-stack task manager app with:
- Python Flask backend (in-memory task storage)
- React frontend (minimal UI)

## Project Structure

```text
task manager/
  backend/
    app.py
    requirements.txt
  frontend/
    index.html
    package.json
    vite.config.js
    src/
      App.jsx
      main.jsx
      styles.css
  APPROACH.md
  README.md
```

## Run Backend

1. Open terminal in `backend` folder.
2. Create virtual environment and install dependencies:

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

3. Start backend server:

```bash
python app.py
```

Backend runs at: `http://127.0.0.1:5000`

## Run Frontend

1. Open another terminal in `frontend` folder.
2. Install dependencies:

```bash
npm install
```

3. Start frontend:

```bash
npm run dev
```

Frontend runs at the URL shown by Vite (usually `http://127.0.0.1:5173`).

## API Endpoints

- `POST /tasks` -> Add a task
- `GET /tasks` -> Get all tasks
- `GET /tasks?status=pending` -> Get only pending tasks
- `GET /tasks?status=completed` -> Get only completed tasks
- `PUT /tasks/:id/complete` -> Mark task as completed

## Notes

- Data is stored in memory, so tasks reset when backend server restarts.
- UI is intentionally minimal and functional, as required.
