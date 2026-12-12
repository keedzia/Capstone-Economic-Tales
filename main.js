/**
 * Shared game controller: renders screens, tracks level progress, and moves
 * the player between the world map and the five story levels.
 */
var app = document.getElementById("app");
var done = [false, false, false, false, false];
var levels = [level1, level2, level3, level4, level5];
var levelInstructions = [
  level1Instructions,
  level2Instructions,
  level3Instructions,
  level4Instructions,
  level5Instructions
];
var levelNotes = [
  level1Notes,
  level2Notes,
  level3Notes,
  level4Notes,
  level5Notes
];
var titles = ["The Three Little Pigs", "Cinderella", "Rapunzel", "Hansel & Gretel", "The Princess & the Pea"];
var points = [[70, 310], [190, 200], [320, 300], [460, 190], [610, 290]];
var currentLevel = 0;
var levelTransitionTimer = null;

/** Replace the game screen and return the viewport to the top. */
function render(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

/** Update the address bar while keeping navigation within the app. */
function setRoute(path, replace) {
  if (window.location.pathname === path) return;
  if (replace) window.history.replaceState(null, "", path);
  else window.history.pushState(null, "", path);
}

/** Build the game title shown on the opening and level screens. */
function gameTitle() {
  return '<h1 style="margin-top:70px">Economics in Fairy Tales</h1>';
}

/** Build a level caption, story title, and map navigation button. */
function levelContentHeader(i) {
  return '<h1>LEVEL ' + (i + 1) + '</h1><div class="box">' +
    '<button class="btn" onclick="showMap()">MAP</button> ' +
    titles[i] + '</div>';
}

/** Build the shared title and heading for a level screen. */
function levelHeader(i) {
  return gameTitle() + levelContentHeader(i);
}

/** Show a level's objective and steps before starting its gameplay. */
function showInstructions(i) {
  currentLevel = i;
  setRoute("/level" + (i + 1));
  var instructions = levelInstructions[i];
  var steps = "";
  for (var step = 0; step < instructions.steps.length; step++) {
    steps += "<li>" + instructions.steps[step] + "</li>";
  }
  render(gameTitle() + '<h1>HOW TO PLAY</h1>' + levelContentHeader(i) +
    '<div class="box"><b>GOAL</b><br>' + instructions.goal +
    '<br><br><b>WHAT TO DO</b><ol>' + steps + '</ol>' +
    '<button class="btn" onclick="startLevel(' + i + ')">START LEVEL</button></div>');
}

/** Start the selected level after the player has read its instructions. */
function startLevel(i) {
  levels[i]();
}

/** Show the notes saved for a completed level. */
function showNotes(i) {
  var notes = levelNotes[i];
  var content = "";
  for (var note = 0; note < notes.length; note++) {
    var text = notes[note]
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
    content += "<p>" + text.replace(/\r?\n/g, "<br>") + "</p>";
  }
  if (!content) {
    content = '<p class="notes-placeholder">Paste this level\'s concepts into its notes file.</p>';
  }
  render('<h1>LEVEL NOTES</h1>' + levelHeader(i) +
    '<div class="box"><div class="notes-content">' + content + '</div>' +
    '<button class="btn" onclick="showMap()">BACK TO MAP</button></div>');
}

/** Render a level result and record completion when the player wins. */
function resultBox(i, win, message) {
  var html = '<div class="box">' + message + '<br><br>';
  if (win) {
    done[i] = true;
    html += '<button class="btn" onclick="showNotes(' + i + ')">VIEW NOTES</button>';
  } else {
    html += '<button class="btn" onclick="levels[' + i + ']()">TRY AGAIN</button>';
  }
  return html + '</div>';
}

/** Show the opening screen. */
function showTitle() {
  setRoute("/homepage");
  render(gameTitle() +
    '<div style="text-align:center"><button class="btn" onclick="showMap()">START GAME</button></div>');
}

/** Draw the world map and its level markers. */
function showMap() {
  setRoute("/map");
  var road = "";
  var circles = "";
  for (var i = 0; i < 5; i++) {
    road += points[i][0] + "," + points[i][1] + " ";
    var color = done[i] ? "#44e000" : "#ffd23f";
    circles += '<circle cx="' + points[i][0] + '" cy="' + points[i][1] + '" r="28" fill="' + color + '" stroke="#2b1a4a" stroke-width="5" onclick="goToLevel(' + i + ')" style="cursor:pointer"/>' +
      '<text x="' + points[i][0] + '" y="' + (points[i][1] + 9) + '" text-anchor="middle" font-size="24" fill="#2b1a4a" style="pointer-events:none">' + (i + 1) + '</text>';
  }
  render('<h1>WORLD MAP</h1><div class="box">' +
    '<svg viewBox="0 0 700 400" style="width:100%">' +
    '<rect width="700" height="400" fill="#e86bff"/>' +
    '<rect y="340" width="700" height="60" fill="#44e000"/>' +
    '<polyline points="' + road + '" fill="none" stroke="#6b3a12" stroke-width="30" stroke-linejoin="round"/>' +
    circles +
    '<text id="hero" font-size="38" style="transition: transform 1s" transform="translate(' + (points[currentLevel][0] - 19) + ',' + (points[currentLevel][1] - 40) + ')">🧚</text>' +
    '</svg></div>' +
    '<div class="box">Click a circle to walk there.</div>');
}

/** Move the player marker to a level, then show its instructions. */
function goToLevel(i) {
  currentLevel = i;
  setRoute("/level" + (i + 1));
  var hero = document.getElementById("hero");
  hero.style.transform = "translate(" + (points[i][0] - 19) + "px," + (points[i][1] - 40) + "px)";
  if (levelTransitionTimer !== null) clearTimeout(levelTransitionTimer);
  levelTransitionTimer = setTimeout(function () {
    levelTransitionTimer = null;
    showInstructions(i);
  }, 1000);
}

/** Render the screen represented by the current clean URL. */
function renderCurrentRoute() {
  var path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path !== window.location.pathname) window.history.replaceState(null, "", path);

  if (path === "/" || path === "/homepage") {
    if (path === "/") window.history.replaceState(null, "", "/homepage");
    showTitle();
    return;
  }
  if (path === "/map") {
    showMap();
    return;
  }
  var levelMatch = /^\/level([1-5])$/.exec(path);
  if (levelMatch) {
    showInstructions(Number(levelMatch[1]) - 1);
    return;
  }

  window.history.replaceState(null, "", "/homepage");
  showTitle();
}

window.addEventListener("popstate", function () {
  if (levelTransitionTimer !== null) {
    clearTimeout(levelTransitionTimer);
    levelTransitionTimer = null;
  }
  renderCurrentRoute();
});

// Level scripts load before this controller, so the level list is ready.
renderCurrentRoute();