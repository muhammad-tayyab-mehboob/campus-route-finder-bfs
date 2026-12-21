# Testing and Algorithm Analysis — Campus Route Finder

This document covers two things for the PBL presentation:

1. the tests for the BFS algorithm, and
2. the algorithm analysis (why BFS, time complexity, space complexity).

The tests are in `tests/test_bfs.py`. They use only the Python standard library.
The BFS code (`algorithm/bfs.py`) and the campus map (`data/campus_map.py`)
were **not** changed.

---

## 1. How to run the tests

Run these commands from the project root:

```bash
# Activate the virtual environment first (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Run every test
python -m unittest discover -s tests -v
```

You can also run only the BFS tests:

```bash
python -m unittest tests.test_bfs -v
```

The tests do not need Flask, the database or the internet. They import
`bfs_shortest_path` and the campus map directly.

---

## 2. What the tests check

Every route test uses the same helper functions:

| Check | Why it matters |
| --- | --- |
| `path[0] == start` | The route must begin at the chosen start location. |
| `path[-1] == destination` | The route must end at the chosen destination. |
| each pair `path[i], path[i+1]` is an edge in the graph | The route never jumps over a missing connection. |
| `len(path) - 1 == distance` | The distance is the number of edges, as the API contract says. |
| `len(path) - 1 == shortest_edge_count(...)` | BFS returned the route with the fewest edges. |

`shortest_edge_count` is a small reference search inside the test file.
It looks at one level of locations at a time and counts the levels.
It does not use `bfs_shortest_path`. The tests compare both results.
So the shortest-path property is checked by a second, independent method.

---

## 3. Test cases

| # | Test name | Situation | Expected result |
| --- | --- | --- | --- |
| 1 | `test_main_gate_to_library` | Normal route, Main Gate → Library | `["Main Gate", "Administration Block", "Library"]`, distance 2 |
| 2 | `test_hostel_to_main_gate` | Another route, Hostel → Main Gate | Valid route, distance 3 |
| 3 | `test_same_location` | Library → Library | `["Library"]`, distance 0 |
| 4 | `test_unknown_start_location` | Start name `"Moon Base"` | Raises `ValueError` |
| 5 | `test_unknown_destination_location` | Destination name `"Moon Base"` | Raises `ValueError` |
| 6 | `test_no_route_in_disconnected_graph` | Two separate pairs: A–B and X–Y, ask A → Y | `None` |
| 7 | `test_route_inside_one_part_of_graph` | Same disconnected graph, ask A → B | `["A", "B"]` |
| 8 | `test_bfs_returns_the_shorter_route` | Graph with a 2-edge route and a 3-edge route, A → E | `["A", "B", "E"]` (the short one) |
| 9 | `test_every_campus_pair_is_shortest` | All 10 × 10 location pairs on the real map | Each route is valid and shortest |

Test 9 uses `subTest`, so one failing pair does not stop the other pairs.

Test 6 is the important one for the "no possible route" case.
The graph is:

```python
DISCONNECTED_GRAPH = {
    "A": ["B"],
    "B": ["A"],
    "X": ["Y"],
    "Y": ["X"],
}
```

`A` can reach `B`, but `A` cannot reach `Y`. BFS empties the queue and returns
`None`. The Flask API turns this into `success: false` with HTTP status 200.

---

## 4. Test results

```text
Ran 9 tests in 0.002s

OK
```

| Result | Count |
| --- | --- |
| Tests passed | 9 |
| Tests failed | 0 |
| Errors | 0 |

No bug was found. The existing BFS implementation does not need a correction.
It returns the shortest route, it handles an unknown name, it handles
start == destination, and it returns `None` when no route exists.

---

## 5. Why BFS is suitable for an unweighted graph

The campus map is an **unweighted** graph: every walking connection counts as
one step. No connection is longer than another one.

BFS visits the graph **level by level**:

- level 0: the start location,
- level 1: locations 1 edge away,
- level 2: locations 2 edges away,
- and so on.

BFS finishes a whole level before it starts the next one.
So the first time BFS reaches a location, it reaches it with the fewest edges.
That is the shortest route.

Because all edges cost the same, a plain queue is enough.
Dijkstra's algorithm or A\* are only needed when edges have different costs.

---

## 6. Time complexity: O(V + E)

- Each location enters the queue **at most once**, because of the `visited` set.
  The work for this part is O(V).
- For each location, the code reads its neighbour list one time.
  In an undirected graph the neighbour entries are 2E, which is O(E).
- Rebuilding the path with `parent` costs at most O(V), which is inside O(V + E).

Total: **O(V + E)** time.

---

## 7. Auxiliary space complexity: O(V)

"Auxiliary" means the extra memory the algorithm needs, not the input graph.

| Structure | Maximum size |
| --- | --- |
| `visited` set | V |
| `parent` dictionary | V |
| `queue` | V |
| returned path | V |

Total: **O(V)** extra space.

The graph itself takes O(V + E) memory, but it is the input. It is created once
in `data/campus_map.py` and BFS does not copy it.

---

## 8. What V and E mean

| Symbol | Meaning | Value for our campus map |
| --- | --- | --- |
| **V** | Number of vertices (campus locations) | **10** |
| **E** | Number of edges (direct walking connections, counted one time per pair) | **16** |

For our sample graph, **V = 10** and **E = 16**.
The time complexity is O(V + E), so the work grows in a linear way when the
number of locations and connections grows.

Note: the adjacency lists hold 32 entries, because each of the 16 connections is
written in both directions (2 × E = 32).

---

## 9. Short summary for the presentation

1. The campus is an unweighted, undirected graph, stored as an adjacency list.
2. BFS uses a queue, a `visited` set and a `parent` map.
3. The first time BFS reaches the destination, that route is the shortest one.
4. `parent` rebuilds the route from destination back to start.
5. Time is O(V + E). Extra space is O(V). For our map V = 10 and E = 16.
6. Nine tests pass. The implementation needs no correction.
