"""
Tests for the BFS shortest path function.

Run from the project root:

    python -m unittest discover -s tests -v

The tests use only the Python standard library (unittest).
They use the real campus map and two small test graphs.
"""

import unittest

from algorithm.bfs import bfs_shortest_path
from data.campus_map import get_graph


# A small graph with no route between the two parts.
# "A" and "B" are connected. "X" and "Y" are connected.
# There is no edge between the two groups, so BFS must return None.
DISCONNECTED_GRAPH = {
    "A": ["B"],
    "B": ["A"],
    "X": ["Y"],
    "Y": ["X"],
}

# A small graph with two routes from "A" to "E":
#   short route: A -> B -> E            (2 edges)
#   long route:  A -> C -> D -> E       (3 edges)
# BFS must return the short route.
TWO_ROUTES_GRAPH = {
    "A": ["B", "C"],
    "B": ["A", "E"],
    "C": ["A", "D"],
    "D": ["C", "E"],
    "E": ["B", "D"],
}


def shortest_edge_count(graph, start, destination):
    """Find the fewest edges between two locations, without using the BFS code.

    This is a simple reference search. It looks at one "level" of locations
    at a time and counts the levels. The tests use it to prove that the BFS
    result is really the shortest one.
    """
    if start == destination:
        return 0

    visited = {start}
    level = [start]
    count = 0

    while level:
        count += 1
        next_level = []

        for location in level:
            for neighbour in graph[location]:
                if neighbour == destination:
                    return count
                if neighbour not in visited:
                    visited.add(neighbour)
                    next_level.append(neighbour)

        level = next_level

    return None


class BFSPathTest(unittest.TestCase):
    """Checks that the returned path is correct and that it is the shortest."""

    def assert_valid_path(self, graph, start, destination, path):
        """Check the start, the end, and every edge of the returned path."""
        self.assertIsNotNone(path, "BFS returned None, but a route exists")
        self.assertEqual(path[0], start, "Path must start at the start location")
        self.assertEqual(path[-1], destination, "Path must end at the destination")

        # Every consecutive pair of locations must be connected in the graph.
        for index in range(len(path) - 1):
            here = path[index]
            there = path[index + 1]
            self.assertIn(
                there,
                graph[here],
                f"No direct connection between {here!r} and {there!r}",
            )

    def assert_shortest(self, graph, start, destination, path):
        """Check that the path uses the fewest possible number of edges."""
        self.assert_valid_path(graph, start, destination, path)
        expected = shortest_edge_count(graph, start, destination)
        actual = len(path) - 1
        self.assertEqual(actual, expected, "BFS did not find the shortest path")

    # 1. Normal route.
    def test_main_gate_to_library(self):
        graph = get_graph()
        path = bfs_shortest_path(graph, "Main Gate", "Library")

        self.assert_valid_path(graph, "Main Gate", "Library", path)
        self.assertEqual(
            path,
            ["Main Gate", "Administration Block", "Library"],
        )
        self.assertEqual(len(path) - 1, 2, "Distance must be 2 edges")

    # 2. Another route.
    def test_hostel_to_main_gate(self):
        graph = get_graph()
        path = bfs_shortest_path(graph, "Hostel", "Main Gate")

        self.assert_valid_path(graph, "Hostel", "Main Gate", path)
        self.assertEqual(len(path) - 1, 3, "Distance must be 3 edges")

    # 3. Same location.
    def test_same_location(self):
        graph = get_graph()
        path = bfs_shortest_path(graph, "Library", "Library")

        self.assertEqual(path, ["Library"])
        self.assertEqual(len(path) - 1, 0, "Distance must be 0 edges")

    # 4. Invalid location.
    def test_unknown_start_location(self):
        graph = get_graph()
        with self.assertRaises(ValueError):
            bfs_shortest_path(graph, "Moon Base", "Library")

    def test_unknown_destination_location(self):
        graph = get_graph()
        with self.assertRaises(ValueError):
            bfs_shortest_path(graph, "Library", "Moon Base")

    # 5. No possible route.
    def test_no_route_in_disconnected_graph(self):
        path = bfs_shortest_path(DISCONNECTED_GRAPH, "A", "Y")

        self.assertIsNone(path, "BFS must return None when no route exists")

    def test_route_inside_one_part_of_graph(self):
        path = bfs_shortest_path(DISCONNECTED_GRAPH, "A", "B")

        self.assertEqual(path, ["A", "B"])

    # Extra check: BFS must choose the short route, not the long one.
    def test_bfs_returns_the_shorter_route(self):
        path = bfs_shortest_path(TWO_ROUTES_GRAPH, "A", "E")

        self.assert_valid_path(TWO_ROUTES_GRAPH, "A", "E", path)
        self.assertEqual(path, ["A", "B", "E"])

    # Extra check: every pair of locations on the real campus map.
    # The test checks the edges and the shortest distance, not the exact names,
    # because the exact names may change if the campus map is edited later.
    def test_every_campus_pair_is_shortest(self):
        graph = get_graph()

        for start in graph:
            for destination in graph:
                path = bfs_shortest_path(graph, start, destination)
                with self.subTest(start=start, destination=destination):
                    self.assert_shortest(graph, start, destination, path)


if __name__ == "__main__":
    unittest.main()
