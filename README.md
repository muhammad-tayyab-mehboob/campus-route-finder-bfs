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
│   └── bfs.py           # BFS shortest path
├── data/                # Campus map data
│   └── campus_map.py    # Campus graph as an adjacency list
├── templates/           # HTML files
│   └── index.html       # Homepage
├── static/              # Files the browser loads directly
│   ├── css/style.css
│   ├── js/script.js
│   └── images/
├── tests/               # Automated tests
│   └── __init__.py
└── docs/                # Reports and diagrams
    └── algorithm.md     # BFS explanation, pseudocode and dry run
```

## Installation

1. Get the project files.

   ```bash
   git clone <your-repository-url>
   cd campus-route-finder-bfs
   ```

2. Create a virtual environment.

   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment.

   Windows CMD:

   ```bat
   venv\Scripts\activate
   ```

   Windows PowerShell:

   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

   Windows (Git Bash):

   ```bash
   source venv/Scripts/activate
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

## API Endpoints

The backend gives these JSON endpoints to the frontend:

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/locations` | GET | Return all campus location names |
| `/api/find-route` | POST | Return the shortest route between two locations |

`GET /api/locations` returns:

```json
{
  "success": true,
  "locations": ["Main Gate", "Parking Area", "Administration Block", "..."]
}
```

`POST /api/find-route` accepts:

```json
{
  "start": "Main Gate",
  "destination": "Library"
}
```

A successful response:

```json
{
  "success": true,
  "path": ["Main Gate", "Administration Block", "Library"],
  "distance": 2,
  "message": "Route found successfully"
}
```

If no route exists, the response is:

```json
{
  "success": false,
  "path": [],
  "distance": null,
  "message": "No route exists between these locations"
}
```

`distance` is the number of edges (connections) on the route.
Missing input gives HTTP 400. An unknown location gives HTTP 404.

Read [docs/algorithm.md](docs/algorithm.md) for the full explanation of BFS,
the pseudocode, a step-by-step dry run, and the time and space complexity.

## Development Status

**Phase 1: Project structure. Done.**

- [x] Folder structure and placeholder files
- [x] Minimal Flask application with a homepage
- [x] README, requirements and .gitignore
- [x] Git repository and first commit

**Phase 2A: BFS algorithm and backend. Done.**

- [x] Campus map data as an undirected, unweighted graph
- [x] BFS implementation with shortest path reconstruction
- [x] API endpoints for locations and route finding
- [x] Algorithm documentation in `docs/algorithm.md`

**Phase 2B: Frontend. Planned.**

- [x] Connect the page to the API
- [x] Show the route and the distance

**Phase 3: Testing and documentation. Planned.**

- [x] Complete user interface
- [x] Tests
- [x] Report and final documentation

## Team

| Name | Role |
| --- | --- |
| M. Tayyab Mehboob | Foundation, Project structure,  GitHub, Integration, report, PPT and submission |
| Zuhra | Algorithm module |
| Rafay | Frontend |
| Yusra | Testing and analysis |
