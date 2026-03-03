from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory storage for tasks
tasks = []
next_id = 1


def serialize_task(task):
    return {
        "id": task["id"],
        "title": task["title"],
        "description": task["description"],
        "completed": task["completed"],
    }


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


@app.route("/tasks", methods=["GET"])
def get_tasks():
    status = request.args.get("status")
    filtered_tasks = tasks

    if status == "pending":
        filtered_tasks = [task for task in tasks if not task["completed"]]
    elif status == "completed":
        filtered_tasks = [task for task in tasks if task["completed"]]
    elif status not in (None, "", "all"):
        return jsonify({"error": "Invalid status filter. Use pending/completed/all"}), 400

    return jsonify([serialize_task(task) for task in filtered_tasks]), 200


@app.route("/tasks/<int:task_id>/complete", methods=["PUT"])
def complete_task(task_id):
    for task in tasks:
        if task["id"] == task_id:
            task["completed"] = True
            return jsonify(serialize_task(task)), 200
    return jsonify({"error": "Task not found"}), 404


if __name__ == "__main__":
    app.run(debug=True, port=5000)
