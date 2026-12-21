# Campus Route Finder Using BFS (Unweighted Paths)

A university group project for the **Analysis of Algorithms** course.

The application finds the shortest route between two places on a campus.
The campus is a graph. Each place is a node. Each path between two places is
an edge. All edges have the same cost, so the graph is unweighted.
A breadth-first search (BFS) finds the shortest path in an unweighted graph.

## Description

This is a small web application built with Flask. The user selects a start
place and an end place. The application finds the shortest route between them
and shows the route to the user.

## Objectives

- Build a campus map as an unweighted graph.
- Implement BFS in a separate, testable module.
- Show the shortest route in a simple web page.
- Compare the time and space complexity of BFS with other search methods.
- Keep the code clean, organized and easy to explain.

## Planned Technologies

| Technology | Use |
| --- | --- |
| Python | Main programming language |
| Flask | Web server and routes |
| HTML | Page structure |
| CSS | Page style |
| JavaScript | Page behaviour and requests to the server |
| Git and GitHub | Version control and teamwork |

## Project Structure

```
campus-route-finder/
├── app.py               # Flask application and routes
├── requirements.txt     # Python dependencies
├── README.md            # This file
├── .gitignore           # Files that Git must not track
├── algorithm/           # Search algorithms
│   ├── __init__.py
│   └── bfs.py           # BFS (placeholder in Phase 1)
├── data/                # Campus map data
│   └── campus_map.py    # Graph data (placeholder in Phase 1)
├── templates/           # HTML files
│   └── index.html       # Homepage
├── static/              # Files the browser loads directly
│   ├── css/style.css
│   ├── js/script.js
│   └── images/
├── tests/               # Automated tests
│   └── __init__.py
└── docs/                # Reports and diagrams
```

## Installation

1. Get the project files.

   ```bash
   git clone <your-repository-url>
   cd campus-route-finder
   ```

2. Create a virtual environment.

   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment.

   Windows (Git Bash):

   ```bash
   source venv/Scripts/activate
   ```

   Windows (PowerShell):

   ```powershell
   venv\Scripts\Activate.ps1
   ```

   macOS or Linux:

   ```bash
   source venv/bin/activate
   ```

4. Install the dependencies.

   ```bash
   pip install -r requirements.txt
   ```

## Run the Application

```bash
python app.py
```

Open <http://127.0.0.1:5000> in your browser. You see the homepage.

## Development Status

**Phase 1: Project structure. Done.**

- [x] Folder structure and placeholder files
- [x] Minimal Flask application with a homepage
- [x] README, requirements and .gitignore
- [x] Git repository and first commit

**Phase 2: Planned.**

- [ ] Campus map data
- [ ] BFS implementation
- [ ] Route finding route on the server

**Phase 3: Planned.**

- [ ] Complete user interface
- [ ] Tests
- [ ] Report and final documentation

## Team

| Name | Role |
| --- | --- |
| (add name) | (add role) |
