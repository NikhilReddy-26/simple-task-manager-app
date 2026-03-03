# Task Manager - Complete Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Backend Explanation](#backend-explanation)
4. [Frontend Explanation](#frontend-explanation)
5. [Backend-Frontend Connection](#backend-frontend-connection)
6. [Data Flow](#data-flow)
7. [API Communication](#api-communication)
8. [Code Walkthrough](#code-walkthrough)

---

## Project Overview

This is a **full-stack task manager application** that allows users to:
- Add new tasks with title and description
- View pending tasks
- Mark tasks as completed
- View completed tasks

**Tech Stack:**
- **Backend:** Python Flask (REST API)
- **Frontend:** React with Vite
- **Data Storage:** In-memory (resets on server restart)
- **Communication:** HTTP REST API calls

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                         │
│                    (http://localhost:5173)                   │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ HTTP Requests (fetch API)
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    FLASK BACKEND SERVER                      │
│                    (http://localhost:5000)                   │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              REST API ENDPOINTS                     │    │
│  │  • POST /tasks          (Add task)                 │    │
│  │  • GET /tasks           (Get all tasks)            │    │
│  │  • GET /tasks?status=   (Filter tasks)             │    │
│  │  • PUT /tasks/:id/complete (Mark complete)         │    │
│  └────────────────────────────────────────────────────┘    │
│                            │                                 │
│                            ▼                                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │           IN-MEMORY DATA STORAGE                    │    │
│  │  tasks = [                                          │    │
│  │    {id: 1, title: "...", completed: false},        │    │
│  │    {id: 2, title: "...", completed: true}          │    │
│  │  ]                                                  │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## Backend Explanation

### File: `backend/app.py`

#### 1. **Imports and Setup**
```python
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
```

- **Flask:** Web framework to create the API server
- **CORS (Cross-Origin Resource Sharing):** Allows the frontend (running on port 5173) to communicate with the backend (running on port 5000). Without CORS, browsers block requests between different ports for security reasons.

#### 2. **Data Storage**
```python
tasks = []
next_id = 1
```

- **tasks:** A Python list that stores all task objects in memory
- **next_id:** Counter to assign unique IDs to each task

#### 3. **Helper Function**
```python
def serialize_task(task):
    return {
        "id": task["id"],
        "title": task["title"],
        "description": task["description"],
        "completed": task["completed"],
    }
```

Converts task dictionary to JSON format for API responses.

#### 4. **API Endpoints**

##### **POST /tasks** - Add a New Task
```python
@app.route("/tasks", methods=["POST"])
def add_task():
    global next_id
    
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    
    if not title:
        return jsonify({"error": "Title is required"}), 400
    
    task = {
        "id": next_id,
        "title": title,
        "description": description,
        "completed": False,
    }
    next_id += 1
    tasks.append(task)
    return jsonify(serialize_task(task)), 201
```

**How it works:**
1. Receives JSON data from frontend
2. Extracts title and description
3. Validates that title is not empty
4. Creates a new task object with unique ID
5. Adds task to the tasks list
6. Returns the created task with status code 201 (Created)

##### **GET /tasks** - Get All Tasks (with optional filtering)
```python
@app.route("/tasks", methods=["GET"])
def get_tasks():
    status = request.args.get("status")
    filtered_tasks = tasks
    
    if status == "pending":
        filtered_tasks = [task for task in tasks if not task["completed"]]
    elif status == "completed":
        filtered_tasks = [task for task in tasks if task["completed"]]
    elif status not in (None, "", "all"):
        return jsonify({"error": "Invalid status filter"}), 400
    
    return jsonify([serialize_task(task) for task in filtered_tasks]), 200
```

**How it works:**
1. Checks for `status` query parameter in URL
2. If `status=pending`, returns only incomplete tasks
3. If `status=completed`, returns only completed tasks
4. If no status or `status=all`, returns all tasks
5. Returns filtered list with status code 200 (OK)

##### **PUT /tasks/:id/complete** - Mark Task as Completed
```python
@app.route("/tasks/<int:task_id>/complete", methods=["PUT"])
def complete_task(task_id):
    for task in tasks:
        if task["id"] == task_id:
            task["completed"] = True
            return jsonify(serialize_task(task)), 200
    return jsonify({"error": "Task not found"}), 404
```

**How it works:**
1. Receives task ID from URL parameter
2. Searches for task with matching ID
3. If found, sets `completed` to True
4. Returns updated task with status code 200
5. If not found, returns error with status code 404 (Not Found)

#### 5. **Server Startup**
```python
if __name__ == "__main__":
    app.run(debug=True, port=5000)
```

Starts the Flask server on port 5000 with debug mode enabled.

---

## Frontend Explanation

### File Structure
- **index.html:** Entry point HTML file
- **main.jsx:** React app initialization
- **App.jsx:** Main application component
- **styles.css:** Styling
- **vite.config.js:** Vite bundler configuration

### File: `frontend/src/main.jsx`

```javascript
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Purpose:** 
- Entry point for React application
- Mounts the App component to the DOM element with id "root"
- StrictMode helps identify potential problems in the app

### File: `frontend/src/App.jsx`

#### 1. **Imports and Constants**
```javascript
import { useEffect, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:5000";
```

- **useState:** React hook for managing component state
- **useEffect:** React hook for side effects (like API calls)
- **API_BASE_URL:** Backend server address

#### 2. **State Management**
```javascript
const [title, setTitle] = useState("");
const [description, setDescription] = useState("");
const [pendingTasks, setPendingTasks] = useState([]);
const [completedTasks, setCompletedTasks] = useState([]);
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
```

**State Variables:**
- **title, description:** Form input values
- **pendingTasks, completedTasks:** Arrays to store tasks
- **error:** Error messages to display
- **loading:** Loading state for button

#### 3. **Fetch Tasks Function**
```javascript
async function fetchTasks() {
  try {
    const [pendingRes, completedRes] = await Promise.all([
      fetch(`${API_BASE_URL}/tasks?status=pending`),
      fetch(`${API_BASE_URL}/tasks?status=completed`),
    ]);

    if (!pendingRes.ok || !completedRes.ok) {
      throw new Error("Could not load tasks");
    }

    const pendingData = await pendingRes.json();
    const completedData = await completedRes.json();
    setPendingTasks(pendingData);
    setCompletedTasks(completedData);
  } catch (err) {
    setError(err.message);
  }
}
```

**How it works:**
1. Makes two parallel API calls using `Promise.all` (more efficient)
2. Fetches pending tasks: `GET /tasks?status=pending`
3. Fetches completed tasks: `GET /tasks?status=completed`
4. Converts responses to JSON
5. Updates state with fetched data
6. Handles errors if requests fail

#### 4. **Load Tasks on Component Mount**
```javascript
useEffect(() => {
  fetchTasks();
}, []);
```

Runs `fetchTasks()` once when component first renders (empty dependency array `[]`).

#### 5. **Add Task Function**
```javascript
async function handleAddTask(event) {
  event.preventDefault();
  setError("");

  if (!title.trim()) {
    setError("Title is required.");
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
      }),
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Could not add task");
    }

    setTitle("");
    setDescription("");
    await fetchTasks();
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}
```

**How it works:**
1. Prevents form default submission behavior
2. Validates title is not empty
3. Sets loading state to true
4. Makes POST request to `/tasks` with task data
5. Clears form inputs on success
6. Refreshes task list
7. Handles errors and resets loading state

#### 6. **Complete Task Function**
```javascript
async function handleCompleteTask(taskId) {
  setError("");
  try {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/complete`, {
      method: "PUT",
    });
    if (!response.ok) {
      throw new Error("Could not mark task as completed");
    }
    await fetchTasks();
  } catch (err) {
    setError(err.message);
  }
}
```

**How it works:**
1. Makes PUT request to `/tasks/:id/complete`
2. Refreshes task list to show updated status
3. Handles errors if request fails

#### 7. **UI Rendering**
```javascript
return (
  <div className="container">
    <h1>Simple Task Manager</h1>

    {/* Form to add tasks */}
    <form className="task-form" onSubmit={handleAddTask}>
      <input
        type="text"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Task description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />
      <button type="submit" disabled={loading}>
        {loading ? "Adding..." : "Add Task"}
      </button>
    </form>

    {/* Error display */}
    {error ? <p className="error">{error}</p> : null}

    {/* Two columns: Pending and Completed */}
    <div className="columns">
      <section>
        <h2>Pending Tasks</h2>
        {pendingTasks.length === 0 ? (
          <p>No pending tasks.</p>
        ) : (
          <ul>
            {pendingTasks.map((task) => (
              <li key={task.id}>
                <strong>{task.title}</strong>
                <p>{task.description || "No description"}</p>
                <button onClick={() => handleCompleteTask(task.id)}>
                  Mark Completed
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Completed Tasks</h2>
        {completedTasks.length === 0 ? (
          <p>No completed tasks.</p>
        ) : (
          <ul>
            {completedTasks.map((task) => (
              <li key={task.id}>
                <strong>{task.title}</strong>
                <p>{task.description || "No description"}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  </div>
);
```

**UI Components:**
- Form with controlled inputs (value tied to state)
- Error message display
- Two-column layout for pending and completed tasks
- Dynamic rendering based on task arrays

---

## Backend-Frontend Connection

### How They Communicate

#### 1. **CORS Configuration (Backend)**
```python
from flask_cors import CORS
CORS(app)
```

**Why needed:**
- Frontend runs on `http://localhost:5173` (Vite dev server)
- Backend runs on `http://localhost:5000` (Flask server)
- Different ports = different origins
- Browsers block cross-origin requests by default
- CORS allows backend to accept requests from frontend

#### 2. **Fetch API (Frontend)**
```javascript
const API_BASE_URL = "http://127.0.0.1:5000";

fetch(`${API_BASE_URL}/tasks`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title, description }),
})
```

**Components:**
- **URL:** Points to backend endpoint
- **method:** HTTP method (GET, POST, PUT)
- **headers:** Tells server we're sending JSON
- **body:** Data sent to server (converted to JSON string)

#### 3. **Request-Response Cycle**

```
Frontend                          Backend
   |                                 |
   |  POST /tasks                    |
   |  {title: "Buy milk"}            |
   |-------------------------------->|
   |                                 |
   |                          Process request
   |                          Add to tasks[]
   |                                 |
   |  Response: 201 Created          |
   |  {id: 1, title: "Buy milk"...}  |
   |<--------------------------------|
   |                                 |
   Update UI with new task
```

---

## Data Flow

### Adding a Task

```
1. User types in form
   ↓
2. User clicks "Add Task"
   ↓
3. handleAddTask() called
   ↓
4. Frontend validates input
   ↓
5. fetch() sends POST request to backend
   ↓
6. Backend receives request
   ↓
7. Backend validates data
   ↓
8. Backend creates task object
   ↓
9. Backend adds to tasks[] array
   ↓
10. Backend sends response with new task
   ↓
11. Frontend receives response
   ↓
12. Frontend calls fetchTasks()
   ↓
13. Frontend updates UI with all tasks
```

### Marking Task Complete

```
1. User clicks "Mark Completed" button
   ↓
2. handleCompleteTask(taskId) called
   ↓
3. fetch() sends PUT request to backend
   ↓
4. Backend finds task by ID
   ↓
5. Backend sets completed = true
   ↓
6. Backend sends updated task
   ↓
7. Frontend calls fetchTasks()
   ↓
8. Task moves from Pending to Completed column
```

---

## API Communication

### Example 1: Adding a Task

**Frontend Request:**
```javascript
fetch("http://127.0.0.1:5000/tasks", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    title: "Buy groceries",
    description: "Milk, eggs, bread"
  })
})
```

**Backend Processing:**
```python
# Receives: {"title": "Buy groceries", "description": "Milk, eggs, bread"}
# Creates: {id: 1, title: "Buy groceries", description: "...", completed: False}
# Adds to tasks list
```

**Backend Response:**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false
}
```

### Example 2: Fetching Pending Tasks

**Frontend Request:**
```javascript
fetch("http://127.0.0.1:5000/tasks?status=pending")
```

**Backend Processing:**
```python
# Filters tasks where completed == False
# Returns filtered list
```

**Backend Response:**
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false
  },
  {
    "id": 3,
    "title": "Call dentist",
    "description": "",
    "completed": false
  }
]
```

### Example 3: Completing a Task

**Frontend Request:**
```javascript
fetch("http://127.0.0.1:5000/tasks/1/complete", {
  method: "PUT"
})
```

**Backend Processing:**
```python
# Finds task with id=1
# Sets task["completed"] = True
```

**Backend Response:**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": true
}
```

---

## Code Walkthrough

### Complete Flow: User Adds a Task

#### Step 1: User Interaction
User types "Buy milk" in the title input and clicks "Add Task" button.

#### Step 2: Form Submission (Frontend)
```javascript
<form onSubmit={handleAddTask}>
```
Form submission triggers `handleAddTask` function.

#### Step 3: Event Handler (Frontend)
```javascript
async function handleAddTask(event) {
  event.preventDefault();  // Prevents page reload
  setError("");            // Clears previous errors
  
  if (!title.trim()) {     // Validates input
    setError("Title is required.");
    return;
  }
  
  setLoading(true);        // Shows "Adding..." on button
```

#### Step 4: HTTP Request (Frontend)
```javascript
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: title.trim(),
      description: description.trim(),
    }),
  });
```

**What happens:**
- Browser sends HTTP POST request to `http://127.0.0.1:5000/tasks`
- Request includes JSON body: `{"title": "Buy milk", "description": ""}`

#### Step 5: Backend Receives Request
```python
@app.route("/tasks", methods=["POST"])
def add_task():
    data = request.get_json(silent=True) or {}
```
Flask receives the request and extracts JSON data.

#### Step 6: Backend Validates and Creates Task
```python
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    
    if not title:
        return jsonify({"error": "Title is required"}), 400
    
    task = {
        "id": next_id,
        "title": title,
        "description": description,
        "completed": False,
    }
    next_id += 1
    tasks.append(task)
```

**What happens:**
- Extracts title and description
- Validates title exists
- Creates task object with unique ID
- Adds to tasks list

#### Step 7: Backend Sends Response
```python
    return jsonify(serialize_task(task)), 201
```

Sends back the created task with status code 201.

#### Step 8: Frontend Receives Response
```javascript
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || "Could not add task");
  }
  
  setTitle("");              // Clears form
  setDescription("");
  await fetchTasks();        // Refreshes task list
```

#### Step 9: Refresh Task List
```javascript
async function fetchTasks() {
  const [pendingRes, completedRes] = await Promise.all([
    fetch(`${API_BASE_URL}/tasks?status=pending`),
    fetch(`${API_BASE_URL}/tasks?status=completed`),
  ]);
  
  const pendingData = await pendingRes.json();
  const completedData = await completedRes.json();
  setPendingTasks(pendingData);
  setCompletedTasks(completedData);
}
```

**What happens:**
- Makes two GET requests to fetch updated task lists
- Updates React state with new data

#### Step 10: UI Re-renders
```javascript
{pendingTasks.map((task) => (
  <li key={task.id}>
    <strong>{task.title}</strong>
    <p>{task.description || "No description"}</p>
    <button onClick={() => handleCompleteTask(task.id)}>
      Mark Completed
    </button>
  </li>
))}
```

React automatically re-renders the component with the new task visible in the Pending Tasks section.

---

## Key Concepts

### 1. **REST API**
- **RE**presentational **S**tate **T**ransfer
- Uses HTTP methods: GET (read), POST (create), PUT (update), DELETE (remove)
- Stateless: each request is independent

### 2. **JSON (JavaScript Object Notation)**
- Data format for communication
- Example: `{"id": 1, "title": "Task", "completed": false}`

### 3. **Asynchronous Programming**
- `async/await`: Waits for operations to complete without blocking
- Allows UI to remain responsive during network requests

### 4. **React State Management**
- `useState`: Creates reactive variables
- When state changes, UI automatically updates

### 5. **Component Lifecycle**
- `useEffect`: Runs code at specific times (e.g., on mount)

---

## Summary

**Backend (Flask):**
- Provides REST API endpoints
- Stores tasks in memory
- Handles CRUD operations (Create, Read, Update)
- Returns JSON responses

**Frontend (React):**
- Provides user interface
- Makes HTTP requests to backend
- Manages UI state
- Renders tasks dynamically

**Connection:**
- Frontend uses `fetch()` to call backend APIs
- Backend enables CORS to accept frontend requests
- Data exchanged in JSON format
- Real-time updates via API calls after each action

**Data Flow:**
User → React Component → fetch() → Flask API → In-memory Storage → JSON Response → React State → UI Update

---

## Running the Application

1. **Start Backend:**
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   python app.py
   ```
   Backend runs at: `http://127.0.0.1:5000`

2. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs at: `http://127.0.0.1:5173`

3. **Use the App:**
   - Open browser to frontend URL
   - Add tasks using the form
   - Mark tasks as completed
   - See tasks move between columns

---

## Important Notes

- **In-Memory Storage:** Tasks are lost when backend restarts
- **No Database:** Simple implementation for learning purposes
- **No Authentication:** Anyone can access the API
- **Single User:** No user accounts or sessions
- **Development Mode:** Not production-ready

This is a learning project demonstrating full-stack development fundamentals!
