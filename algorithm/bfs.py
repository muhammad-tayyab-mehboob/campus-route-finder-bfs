"""
Breadth-first search (BFS) for unweighted paths.

The campus map is an undirected, unweighted graph.
Each location is a vertex. Each direct walking connection is one edge.
All edges have the same cost (1 step), so BFS finds the shortest route
in number of edges.

Main function:
    bfs_shortest_path(graph, start, destination) -> list[str] | None
"""

from collections import deque


def bfs_shortest_path(graph, start, destination):
    """Find the shortest path from start to destination with BFS.

    Arguments:
        graph:       adjacency list, for example {"A": ["B"], "B": ["A"]}
        start:       name of the start location
        destination: name of the destination location

    Return:
        A list of location names from start to destination (both included).
        A list with only the start location if start == destination.
        None if no route exists between the two locations.

    Raise:
        ValueError if start or destination is not a location in the graph.
    """
    # The function must not guess. A wrong name is an error, not a "no route".
    if start not in graph:
        raise ValueError(f"Unknown start location: {start!r}")
    if destination not in graph:
        raise ValueError(f"Unknown destination location: {destination!r}")

    # Going from a place to the same place is a path of zero edges.
    if start == destination:
        return [start]

    # visited: locations that are already in the queue or already processed.
    # parent:  for each location, the location we came from.
    #          BFS fills this, and we use it later to rebuild the path.
    visited = {start}
    parent = {start: None}

    # A queue keeps the BFS order: first in, first out.
    queue = deque([start])

    while queue:
        current = queue.popleft()

        for neighbour in graph[current]:
            if neighbour in visited:
                continue  # Already reached by a shorter or equal route.

            visited.add(neighbour)
            parent[neighbour] = current

            # BFS reaches each location by the shortest route first.
            # So we can stop as soon as we reach the destination.
            if neighbour == destination:
                return _build_path(parent, destination)

            queue.append(neighbour)

    # The queue is empty and the destination was never reached.
    # This happens when the destination is in a different part of the graph.
    return None


def _build_path(parent, destination):
    """Rebuild the path by walking back from the destination to the start."""
    path = []
    current = destination

    while current is not None:
        path.append(current)
        current = parent[current]

    path.reverse()  # The walk went backwards, so reverse it.
    return path
