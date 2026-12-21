"""
Campus Route Finder Using BFS (Unweighted Paths)
------------------------------------------------
Phase 1: project foundation only.

This is a minimal Flask application. It starts the web server and shows the
homepage. The BFS algorithm and the campus map data come in the next phases.
"""

from flask import Flask, render_template

# The Flask application object.
# Flask uses the "templates" folder for HTML and the "static" folder for
# CSS, JavaScript and images. Both folders are in this project root.
app = Flask(__name__)


@app.route("/")
def home():
    """Show the basic homepage."""
    return render_template("index.html")


if __name__ == "__main__":
    # debug=True gives clear error messages while you develop.
    # Turn it off before you publish the project.
    app.run(debug=True)
