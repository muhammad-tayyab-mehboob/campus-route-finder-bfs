"""
Campus Route Finder Using BFS (Unweighted Paths)
------------------------------------------------
Phase 2A: BFS algorithm and backend API.

The Flask application shows the homepage and gives a JSON API to the frontend:

    GET  /api/locations   -> all campus locations
    POST /api/find-route  -> the shortest route between two locations

The BFS code is in algorithm/bfs.py. The campus map is in data/campus_map.py.
"""

from flask import Flask, jsonify, render_template, request

from algorithm.bfs import bfs_shortest_path
from data.campus_map import get_locations, get_graph

# The Flask application object.
# Flask uses the "templates" folder for HTML and the "static" folder for
# CSS, JavaScript and images. Both folders are in this project root.
app = Flask(__name__)


# ---------------------------------------------------------------------------
# Web page
# ---------------------------------------------------------------------------
@app.route("/")
def home():
    """Show the homepage. The frontend team owns this page."""
    return render_template("index.html")


# ---------------------------------------------------------------------------
# API endpoints
# ---------------------------------------------------------------------------
@app.route("/api/locations", methods=["GET"])
def api_locations():
    """Return all campus locations that the user can choose."""
    return jsonify({
        "success": True,
        "locations": get_locations(),
    })


@app.route("/api/find-route", methods=["POST"])
def api_find_route():
    """Find the shortest route between two locations with BFS.

    Request JSON:
        {"start": "Main Gate", "destination": "Library"}

    The "success", "path", "distance" and "message" keys are the same in
    every normal response, so the frontend can read them safely.
    """
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return _error(400, "Request body must be JSON with start and destination")

    start = data.get("start")
    destination = data.get("destination")

    # Missing or empty input is a client error (HTTP 400).
    if not _is_location_name(start) or not _is_location_name(destination):
        return _error(400, "Both start and destination are required")

    # A name that is not on the campus map is also a client error (HTTP 404).
    locations = get_graph()
    unknown = [name for name in (start, destination) if name not in locations]
    if unknown:
        return _error(404, f"Unknown location: {', '.join(unknown)}")

    # BFS needs no extra checks now: start and destination are valid.
    path = bfs_shortest_path(locations, start, destination)

    # No route between two valid locations is not a server error.
    if path is None:
        return jsonify({
            "success": False,
            "path": [],
            "distance": None,
            "message": "No route exists between these locations",
        })

    return jsonify({
        "success": True,
        "path": path,
        # Number of edges on the route. The path list has one more item
        # than the number of edges, because it starts and ends with a location.
        "distance": len(path) - 1,
        "message": "Route found successfully",
    })


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _is_location_name(value):
    """Return True if value is a non-empty string."""
    return isinstance(value, str) and value.strip() != ""


def _error(status_code, message):
    """Build an error response that keeps the normal response structure."""
    return jsonify({
        "success": False,
        "path": [],
        "distance": None,
        "message": message,
    }), status_code


if __name__ == "__main__":
    # debug=True gives clear error messages while you develop.
    # Turn it off before you publish the project.
    app.run(debug=True)
