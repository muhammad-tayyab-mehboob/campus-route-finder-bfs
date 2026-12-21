// Campus Route Finder - frontend logic (Phase 2B)
//
// This file only talks to the backend and shows the results.
// BFS runs on the server, in algorithm/bfs.py. Do not write BFS here.

// The page elements we need.
var startSelect = document.getElementById("start-select");
var destinationSelect = document.getElementById("destination-select");
var routeForm = document.getElementById("route-form");
var findButton = document.getElementById("find-route-button");
var errorMessage = document.getElementById("error-message");
var resultCard = document.getElementById("result-card");
var pathList = document.getElementById("path-list");
var distanceValue = document.getElementById("distance-value");
var resultNote = document.getElementById("result-note");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function showError(text) {
  errorMessage.textContent = text;
  errorMessage.hidden = false;
}

function hideError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

// Fill one dropdown with the location names.
function fillSelect(select, locations) {
  select.innerHTML = "";

  var placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a location";
  placeholder.disabled = true;
  placeholder.selected = true;
  select.appendChild(placeholder);

  locations.forEach(function (name) {
    var option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
}

// Show the route as a numbered list: 1. Main Gate  2. Library
function showPath(path) {
  pathList.innerHTML = "";

  path.forEach(function (name) {
    var item = document.createElement("li");
    item.textContent = name;
    pathList.appendChild(item);
  });
}

// Show the result card and hide the error message.
function showResult(path, distance) {
  hideError();
  showPath(path);
  distanceValue.textContent = distance;

  // Start and destination are the same place: distance is zero.
  if (distance === 0) {
    resultNote.textContent = "The start and the destination are the same location.";
    resultNote.hidden = false;
  } else {
    resultNote.hidden = true;
  }

  resultCard.hidden = false;
}

function hideResult() {
  resultCard.hidden = true;
}

// ---------------------------------------------------------------------------
// 1. Load the locations when the page opens
// ---------------------------------------------------------------------------
async function loadLocations() {
  try {
    var response = await fetch("/api/locations");
    var data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error("The server did not send the location list.");
    }

    fillSelect(startSelect, data.locations);
    fillSelect(destinationSelect, data.locations);
    findButton.disabled = false;
  } catch (error) {
    startSelect.innerHTML = '<option value="">No locations available</option>';
    destinationSelect.innerHTML = '<option value="">No locations available</option>';
    showError("Could not load the campus locations. Please reload the page.");
  }
}

// ---------------------------------------------------------------------------
// 2. Send the two locations and show the answer
// ---------------------------------------------------------------------------
async function findRoute(start, destination) {
  hideError();
  hideResult();
  findButton.disabled = true;
  findButton.textContent = "Finding route...";

  try {
    var response = await fetch("/api/find-route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: start, destination: destination }),
    });

    var data = await response.json();

    // {"success": true,  "path": [...], "distance": 2, "message": "..."}
    // {"success": false, "path": [],    "distance": null, "message": "..."}
    if (data.success) {
      showResult(data.path, data.distance);
    } else {
      // For example: no route exists between these locations.
      showError(data.message || "No route exists between these locations.");
    }
  } catch (error) {
    showError("Could not reach the server. Please try again.");
  } finally {
    findButton.disabled = false;
    findButton.textContent = "Find Route";
  }
}

// ---------------------------------------------------------------------------
// 3. Handle the button click and the Enter key
// ---------------------------------------------------------------------------
routeForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var start = startSelect.value;
  var destination = destinationSelect.value;

  // Both dropdowns must have a choice.
  if (!start || !destination) {
    showError("Please choose a starting location and a destination.");
    return;
  }

  findRoute(start, destination);
});

// Start loading as soon as the page is ready.
loadLocations();
