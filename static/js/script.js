/* ==========================================================================
   Campus Route Finder - frontend script (Phase 2B)

   What this file does:
     1. Loads the campus locations from the API and fills the two dropdowns.
     2. Draws the campus map (nodes and connections) as an SVG graph.
     3. Sends the chosen start and destination to the API and shows the
        shortest route returned by BFS, both as a list and on the map.

   The backend API (see README):
     GET  /api/locations   -> { success, locations: [...] }
     POST /api/find-route  -> { success, path: [...], distance, message }
   ========================================================================== */

(function () {
  "use strict";

  // --- Presentation data -------------------------------------------------
  // The API returns location names only, not drawing coordinates, so the
  // frontend keeps the map layout here. Positions are in the SVG viewBox
  // (820 x 520). Edges mirror data/campus_map.py and are listed once each.
  var POSITIONS = {
    "Main Gate": [90, 430],
    "Parking Area": [90, 250],
    "Administration Block": [270, 320],
    "Academic Block": [430, 150],
    "Library": [470, 320],
    "Computer Science Department": [650, 230],
    "Cafeteria": [610, 400],
    "Auditorium": [390, 450],
    "Sports Complex": [200, 475],
    "Hostel": [685, 470]
  };

  var EDGES = [
    ["Main Gate", "Parking Area"],
    ["Main Gate", "Administration Block"],
    ["Parking Area", "Administration Block"],
    ["Parking Area", "Sports Complex"],
    ["Administration Block", "Academic Block"],
    ["Administration Block", "Library"],
    ["Academic Block", "Library"],
    ["Academic Block", "Computer Science Department"],
    ["Academic Block", "Auditorium"],
    ["Library", "Computer Science Department"],
    ["Library", "Cafeteria"],
    ["Computer Science Department", "Cafeteria"],
    ["Cafeteria", "Auditorium"],
    ["Cafeteria", "Hostel"],
    ["Auditorium", "Sports Complex"],
    ["Sports Complex", "Hostel"]
  ];

  var SVG_NS = "http://www.w3.org/2000/svg";

  // --- Element references ------------------------------------------------
  var startSelect = document.getElementById("start");
  var destSelect = document.getElementById("destination");
  var form = document.getElementById("route-form");
  var findBtn = document.getElementById("find-btn");
  var clearBtn = document.getElementById("clear-btn");
  var swapBtn = document.getElementById("swap");
  var statusEl = document.getElementById("status");
  var resultEl = document.getElementById("result");
  var distanceEl = document.getElementById("distance");
  var pathEl = document.getElementById("route-path");
  var svg = document.getElementById("map");

  // Remember the SVG elements we create so we can highlight them later.
  var nodeEls = {}; // name -> <g> group
  var edgeEls = {}; // "A|B" (sorted) -> <line>

  // --- Start -------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", init);

  function init() {
    loadLocations();
    form.addEventListener("submit", onFindRoute);
    clearBtn.addEventListener("click", resetView);
    swapBtn.addEventListener("click", swapSelections);
  }

  // --- Load locations and fill the dropdowns -----------------------------
  function loadLocations() {
    fetch("/api/locations")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data.success || !Array.isArray(data.locations)) {
          throw new Error("The server did not return a list of locations.");
        }
        fillSelect(startSelect, data.locations, 0);
        fillSelect(destSelect, data.locations, data.locations.length - 1);
        drawMap(data.locations);
        setStatus(
          "Choose a start and a destination, then press Find Route.",
          ""
        );
      })
      .catch(function (err) {
        setStatus("Could not load locations: " + err.message, "is-error");
      });
  }

  // Fill one <select> with options and pick a sensible default index.
  function fillSelect(select, locations, defaultIndex) {
    select.innerHTML = "";
    locations.forEach(function (name, i) {
      var opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      if (i === defaultIndex) {
        opt.selected = true;
      }
      select.appendChild(opt);
    });
  }

  // --- Draw the campus map as an SVG graph -------------------------------
  function drawMap(locations) {
    svg.innerHTML = "";
    nodeEls = {};
    edgeEls = {};

    // Edges first so the nodes sit on top of the lines.
    EDGES.forEach(function (pair) {
      var a = POSITIONS[pair[0]];
      var b = POSITIONS[pair[1]];
      if (!a || !b) { return; }

      var line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", a[0]);
      line.setAttribute("y1", a[1]);
      line.setAttribute("x2", b[0]);
      line.setAttribute("y2", b[1]);
      line.setAttribute("class", "edge");
      svg.appendChild(line);
      edgeEls[edgeKey(pair[0], pair[1])] = line;
    });

    // Nodes (a circle plus a label), grouped so we can highlight both.
    locations.forEach(function (name) {
      var pos = POSITIONS[name];
      if (!pos) { return; }

      var group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "node");

      var dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", pos[0]);
      dot.setAttribute("cy", pos[1]);
      dot.setAttribute("r", 9);
      dot.setAttribute("class", "node-dot");
      group.appendChild(dot);

      var label = document.createElementNS(SVG_NS, "text");
      label.setAttribute("x", pos[0]);
      label.setAttribute("y", pos[1] + 24);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "node-label");
      label.textContent = name;
      group.appendChild(label);

      svg.appendChild(group);
      nodeEls[name] = group;
    });
  }

  // A stable key for an undirected edge, independent of the order.
  function edgeKey(a, b) {
    return a < b ? a + "|" + b : b + "|" + a;
  }

  // --- Find the route ----------------------------------------------------
  function onFindRoute(event) {
    event.preventDefault();

    var start = startSelect.value;
    var destination = destSelect.value;

    if (!start || !destination) {
      setStatus("Please choose both a start and a destination.", "is-error");
      return;
    }

    if (start === destination) {
      // Handle it on the frontend so the user gets instant feedback.
      showRoute([start], 0, "Start and destination are the same place.");
      return;
    }

    setLoading(true);

    fetch("/api/find-route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: start, destination: destination })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        var data = result.data;
        if (data.success && Array.isArray(data.path) && data.path.length) {
          showRoute(data.path, data.distance, data.message);
        } else {
          // No route, or a 400 / 404 error. Show the server's message.
          clearHighlight();
          resultEl.classList.add("hidden");
          setStatus(data.message || "No route was found.", "is-error");
        }
      })
      .catch(function (err) {
        setStatus("Request failed: " + err.message, "is-error");
      })
      .finally(function () {
        setLoading(false);
      });
  }

  // --- Show the route in the panel and on the map ------------------------
  function showRoute(path, distance, message) {
    setStatus(message || "Route found successfully.", "is-success");

    distanceEl.textContent = distance;
    pathEl.innerHTML = "";

    path.forEach(function (name, i) {
      var li = document.createElement("li");

      var stop = document.createElement("span");
      stop.className = "stop-name";
      stop.textContent = name;
      li.appendChild(stop);

      if (i === 0 || i === path.length - 1) {
        var tag = document.createElement("span");
        tag.className = "stop-tag";
        tag.textContent = i === 0 ? "Start" : "Destination";
        li.appendChild(tag);
      }
      pathEl.appendChild(li);
    });

    resultEl.classList.remove("hidden");
    highlightPath(path);
  }

  // Colour the nodes and edges that make up the route.
  function highlightPath(path) {
    clearHighlight();

    path.forEach(function (name, i) {
      var group = nodeEls[name];
      if (!group) { return; }
      group.classList.add("on-route");
      if (i === 0 || i === path.length - 1) {
        group.classList.add("endpoint");
      }

      // Highlight the edge to the next stop on the route.
      if (i < path.length - 1) {
        var line = edgeEls[edgeKey(name, path[i + 1])];
        if (line) {
          line.classList.add("on-route");
        }
      }
    });
  }

  function clearHighlight() {
    Object.keys(nodeEls).forEach(function (name) {
      nodeEls[name].classList.remove("on-route", "endpoint");
    });
    Object.keys(edgeEls).forEach(function (key) {
      edgeEls[key].classList.remove("on-route");
    });
  }

  // --- Small UI helpers --------------------------------------------------
  function swapSelections() {
    var tmp = startSelect.value;
    startSelect.value = destSelect.value;
    destSelect.value = tmp;
  }

  function resetView() {
    resultEl.classList.add("hidden");
    clearHighlight();
    setStatus("Choose a start and a destination, then press Find Route.", "");
  }

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function setLoading(isLoading) {
    findBtn.disabled = isLoading;
    findBtn.textContent = isLoading ? "Finding…" : "Find Route";
  }
})();
