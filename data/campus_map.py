"""
Campus map data for the Campus Route Finder.

The campus is an undirected, unweighted graph in an adjacency list:

    CAMPUS_MAP = {
        "Location A": ["Location B", "Location C"],
        "Location B": ["Location A"],
        ...
    }

Each key is a location (a vertex).
Each value lists the locations that have a direct walking connection (edges).

The graph is undirected, so every connection appears in both lists:
"Main Gate" -> "Parking Area" and "Parking Area" -> "Main Gate".
If you add a connection, add it in both places.

To add a new location, add a new key with its list of neighbours.
The BFS algorithm and the API read this dictionary, so you do not need to
change any other file.

The graph is connected. BFS still works if a location becomes disconnected,
because it returns None when no route exists.
"""

CAMPUS_MAP = {
    "Main Gate": [
        "Parking Area",
        "Administration Block",
    ],
    "Parking Area": [
        "Main Gate",
        "Administration Block",
        "Sports Complex",
    ],
    "Administration Block": [
        "Main Gate",
        "Parking Area",
        "Academic Block",
        "Library",
    ],
    "Academic Block": [
        "Administration Block",
        "Library",
        "Computer Science Department",
        "Auditorium",
    ],
    "Library": [
        "Administration Block",
        "Academic Block",
        "Computer Science Department",
        "Cafeteria",
    ],
    "Computer Science Department": [
        "Academic Block",
        "Library",
        "Cafeteria",
    ],
    "Cafeteria": [
        "Library",
        "Computer Science Department",
        "Auditorium",
        "Hostel",
    ],
    "Auditorium": [
        "Academic Block",
        "Cafeteria",
        "Sports Complex",
    ],
    "Sports Complex": [
        "Parking Area",
        "Auditorium",
        "Hostel",
    ],
    "Hostel": [
        "Cafeteria",
        "Sports Complex",
    ],
}


def get_locations():
    """Return the names of all campus locations, in a stable order."""
    return list(CAMPUS_MAP.keys())


def get_graph():
    """Return the adjacency list of the campus map."""
    return CAMPUS_MAP
