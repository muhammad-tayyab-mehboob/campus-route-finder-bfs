# BFS Algorithm — Campus Route Finder

This document explains the algorithm in `algorithm/bfs.py`.
It is written for a student who must explain the code in a viva.

---

## 1. Problem definition

A student is at one campus location and wants to go to another campus location.
We must find the **shortest route** between the two locations.

"Shortest" means the **smallest number of walking connections (edges)**.
Every connection has the same cost, for example: one connection = one step.
No connection is longer or more expensive than another one.

So the input is:

- a campus with locations and direct walking connections,
- a start location,
- a destination location.

The output is:

- the list of locations to walk through, in order, or
- `None` if the destination cannot be reached.

---

## 2. Graph representation

We model the campus as a graph:

| Graph term | In this project |
| --- | --- |
| Vertex (node) | A campus location, for example "Library" |
| Edge | A direct walking connection between two locations |
| Weight | Not used. Every edge has the same cost, so the graph is **unweighted** |

The graph is **undirected**. A path you can walk one way, you can walk back.
So the edge "Main Gate" — "Parking Area" works in both directions.

We store the graph in an **adjacency list** in `data/campus_map.py`.
An adjacency list is a Python dictionary. Each key is a location. Each value is
the list of locations that are directly connected to it.

```python
CAMPUS_MAP = {
    "Main Gate": ["Parking Area", "Administration Block"],
    "Parking Area": ["Main Gate", "Administration Block", "Sports Complex"],
    ...
}
```

Why an adjacency list:

- It uses little memory for a small, sparse graph like a campus.
- It gives the neighbours of a location directly: `graph[current]`.
- It is easy to read and easy to modify.

Because the graph is undirected, each connection appears in **both** lists.
If you add a connection, add it in both places.

---

## 3. Why BFS is suitable for this problem

BFS explores the graph **level by level**:

- Level 0: the start location.
- Level 1: all locations 1 edge away.
- Level 2: all locations 2 edges away.
- and so on.

BFS always finishes a whole level before it starts the next level.
Therefore, the **first time** BFS reaches a location, it reaches it by the route
with the **fewest edges**. That is exactly the shortest path we need.

BFS needs this condition: all edges must have the same cost.
Our campus graph meets this condition, because every walking connection counts
as one step.

Why not Dijkstra's algorithm or A*:

- They give the shortest path in **weighted** graphs. Our graph has no weights.
- They are more complex and do more work than needed here.
- The goal of this project is to show BFS. So we use only BFS.

---

## 4. BFS pseudocode

```text
function BFS_SHORTEST_PATH(graph, start, destination)

    if start is not in graph: error
    if destination is not in graph: error
    if start == destination: return [start]

    queue   <- empty queue
    visited <- { start }
    parent  <- { start: None }

    push start into queue

    while queue is not empty:

        current <- pop the front item of queue

        for each neighbour of graph[current]:

            if neighbour is in visited:
                continue                    # already reached

            visited.add(neighbour)
            parent[neighbour] <- current

            if neighbour == destination:
                return BUILD_PATH(parent, destination)

            push neighbour into queue

    return None                             # no route exists


function BUILD_PATH(parent, destination)

    path    <- empty list
    current <- destination

    while current is not None:
        add current to the front of path
        current <- parent[current]

    return path
```

The three data structures and their jobs:

| Structure | Job |
| --- | --- |
| `queue` | Keeps the BFS order (first in, first out), so BFS works level by level |
| `visited` | Stops BFS from visiting the same location again, which prevents loops and keeps the work small |
| `parent` | Remembers which location we came from, so we can rebuild the route |

In Python the queue is `collections.deque`, which makes `popleft()` fast.

---

## 5. Step-by-step dry run

Start: **Main Gate**. Destination: **Library**.

The neighbours are used in the order of the adjacency list in `campus_map.py`.

| Step | Queue before pop | Pop (current) | Neighbours checked | Action |
| --- | --- | --- | --- | --- |
| Start | — | — | — | Queue = [Main Gate], visited = {Main Gate}, parent = {Main Gate: None} |
| 1 | [Main Gate] | Main Gate | Parking Area, Administration Block | Both are new. Add both to visited and queue. parent: Parking Area ← Main Gate, Administration Block ← Main Gate |
| 2 | [Parking Area, Administration Block] | Parking Area | Main Gate, Administration Block, Sports Complex | Main Gate and Administration Block are visited (skip). Sports Complex is new. parent: Sports Complex ← Parking Area. Queue = [Administration Block, Sports Complex] |
| 3 | [Administration Block, Sports Complex] | Administration Block | Main Gate, Parking Area, Academic Block, Library | Main Gate and Parking Area are visited (skip). Academic Block is new (parent: Academic Block ← Administration Block). **Library is new and is the destination.** parent: Library ← Administration Block. Stop and rebuild the path. |

At step 3, BFS found the Library at level 2, so the route has **2 edges**.

Shortest path reconstruction (`parent` is used backwards):

```text
Library   -> parent = Administration Block
          -> parent = Main Gate
          -> parent = None  (start, stop here)

Backwards: Library, Administration Block, Main Gate
Reversed:  Main Gate, Administration Block, Library
```

Result:

```json
{
  "path": ["Main Gate", "Administration Block", "Library"],
  "distance": 2
}
```

Note: BFS stopped at step 3 and did not look at Sports Complex.
BFS stops at the moment it reaches the destination, because that first arrival
is already the shortest route. The remaining items in the queue would only give
routes with the same number of edges or more.

---

## 6. Shortest path reconstruction using the parent dictionary

`parent` is a dictionary where each key is a location and each value is the
location **before** it on the route. `parent[start]` is `None`, because the start
location has no location before it.

Example after the dry run:

```python
parent = {
    "Main Gate": None,
    "Parking Area": "Main Gate",
    "Administration Block": "Main Gate",
    "Sports Complex": "Parking Area",
    "Academic Block": "Administration Block",
    "Library": "Administration Block",
}
```

`_build_path` starts at the destination and follows the `parent` links until it
reaches `None`. This walk goes **backwards**, from destination to start. So the
last step is `path.reverse()`, which puts the route in walking order.

The function does not store whole routes inside the queue. It stores only one
parent per location. That keeps the memory small.

---

## 7. Time complexity: O(V + E)

- Every location enters the queue **at most once**, because of the `visited` set.
  This part costs O(V).
- For every location we look at its neighbour list one time. The total number of
  neighbour entries is 2E in an undirected graph, which is O(E).
- Rebuilding the path costs O(V) in the worst case, and O(V) is smaller than
  O(V + E).

Total: **O(V + E)**.

This is **linear** in the size of the graph, which is the best possible for a
search that must look at the graph.

---

## 8. Space complexity: O(V)

- `visited` holds at most V locations.
- `parent` holds at most V entries.
- `queue` holds at most V locations.
- The returned path has at most V locations.

Total: **O(V)**.

The graph itself takes O(V + E) memory, but that is the input data. It is stored
once in `campus_map.py` and is not created by BFS.

---

## 9. What V and E mean in this project

| Symbol | Meaning here | Count in the sample map |
| --- | --- | --- |
| **V** (vertices) | The number of campus locations on the map | 10 |
| **E** (edges) | The number of direct walking connections between locations, counted one time per pair | 16 |

For the sample graph, **V = 10** and **E = 16**. So the time complexity is
**O(V + E)**. This means the work grows in a linear way with the number of
locations and connections. A bigger campus has more of both, but the growth
stays linear.

How to count E for the sample map:

```text
Main Gate — Parking Area
Main Gate — Administration Block
Parking Area — Administration Block
Parking Area — Sports Complex
Administration Block — Academic Block
Administration Block — Library
Academic Block — Library
Academic Block — Computer Science Department
Academic Block — Auditorium
Library — Computer Science Department
Library — Cafeteria
Computer Science Department — Cafeteria
Cafeteria — Auditorium
Cafeteria — Hostel
Auditorium — Sports Complex
Sports Complex — Hostel
```

That is 16 connections (edges). The adjacency lists hold 32 entries, because
each connection is written in both directions: 2 × E.

---

## 10. Edge cases in the code

| Case | Behaviour |
| --- | --- |
| Start equals destination | Returns `[start]`, distance 0. No walk is needed. |
| Unknown location name | `bfs_shortest_path` raises `ValueError`. The API answers HTTP 404. |
| Missing or empty input | The API answers HTTP 400. The algorithm itself is not called. |
| No route between two valid locations | Returns `None`. The API answers HTTP 200 with `success: false`. |
| Disconnected graph | BFS simply reaches no more locations, the queue becomes empty, and it returns `None`. No extra code is needed. |
| Cycle in the graph | `visited` stops BFS from going around the cycle again. |

---

## 11. API summary

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/locations` | GET | Return all campus location names |
| `/api/find-route` | POST | Return the shortest route between two locations |

Successful route response:

```json
{
  "success": true,
  "path": ["Main Gate", "Administration Block", "Library"],
  "distance": 2,
  "message": "Route found successfully"
}
```

No route response (HTTP 200):

```json
{
  "success": false,
  "path": [],
  "distance": null,
  "message": "No route exists between these locations"
}
```

Error responses use the same structure and `success: false`, with these codes:

| Status | `message` | Cause |
| --- | --- | --- |
| 400 | `Request body must be JSON with start and destination` | Body is not a JSON object |
| 400 | `Both start and destination are required` | A field is missing, empty or not a string |
| 404 | `Unknown location: ...` | A name is not on the campus map |

---

## 12. How to run the code

Create a virtual environment in the project folder, then activate it:

Windows CMD:

```bat
venv\Scripts\activate
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Windows Git Bash:

```bash
source venv/Scripts/activate
```

macOS or Linux:

```bash
source venv/bin/activate
```

Then install the dependencies and start the server:

```bash
pip install -r requirements.txt
python app.py
```

Then open <http://127.0.0.1:5000> in a browser.
