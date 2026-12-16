# To-Do List with API Integration

A to-do list web app. You can add, edit, complete and delete tasks, filter them, and see a progress bar. Tasks can also be loaded from, and sent to, a public API.

**Author:** Sirena Mansurova, SCA 25C
**Live demo:** [add your link here]

## Features

- Add a task (the new task is also sent to the API with a `POST` request)
- **Load todos from API**: loads 10 sample tasks with a `GET` request
- Mark tasks as done with a checkbox
- Edit a task title in place: double-click or press **Edit**, then Enter to save or Esc to cancel
- Delete a task
- Filter tasks: **All**, **Active**, **Done**, with a counter on each tab
- Progress bar and a "done" percentage
- **Clear completed** removes all finished tasks after a confirmation
- The list is saved in the browser and restored after a reload
- Light and dark theme, remembered between visits
- Works on desktop and mobile

## The 5 added JavaScript functions

| Function | What it does |
| --- | --- |
| `saveTodos()` / `restoreTodos()` | Save the list to `localStorage` and restore it on start |
| `filterTodos()` | Shows all, active or done tasks |
| `editTodo()` | Edits a task title in place |
| `deleteTodo()` | Deletes one task |
| `clearCompleted()` | Removes all completed tasks |

## Technologies

- HTML5, CSS3, JavaScript (no frameworks, no build step)
- `fetch()` with `GET` and `POST`
- `localStorage` for tasks and theme
- Google Fonts: Fraunces and DM Sans

## API

[JSONPlaceholder](https://jsonplaceholder.typicode.com/) is a free practice API.

```
GET  https://jsonplaceholder.typicode.com/todos?_limit=10
POST https://jsonplaceholder.typicode.com/todos
     body: { "title": "...", "completed": false, "userId": 1 }
```

JSONPlaceholder does not really store new data: it only answers as if it did. That is why the list is kept in `localStorage`, and each task gets its own local id (`uid`).

## Project structure

```
index.html   page structure
style.css    design, themes, responsive layout
script.js    API requests, list logic and all functions
README.md    this file
```

## How to run

1. Download or clone the project.
2. Open `index.html` in a browser. No server or installation is needed.
3. An internet connection is required for the API and fonts.

## Notes

- Tasks and theme are stored only in your browser, so they are not shared between devices.
- Titles of tasks loaded from the API are replaced with readable English titles.
