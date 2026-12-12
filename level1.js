/**
 * The Three Little Pigs level demonstrates opportunity cost and comparative
 * advantage through building choices and trading materials.
 */
var houseNames = ["Straw", "Sticks", "Bricks"];
var houseHours = [2, 4, 7];
var houseStrength = [20, 50, 90];

var wallOptions = [
  { seller: "Wiggy (you)", emoji: "🐷", name: "Straw walls", hours: 2, strength: 20 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Reinforced straw walls", hours: 4, strength: 30 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Stick walls", hours: 4, strength: 50 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Reinforced stick walls", hours: 6, strength: 65 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Brick walls (working slowly)", hours: 8, strength: 90 },
  { seller: "Melvin", emoji: "🐷", name: "Stick walls", hours: 1, strength: 50 },
  { seller: "Melvin", emoji: "🐷", name: "Reinforced stick walls", hours: 2, strength: 65 },
  { seller: "Iggy", emoji: "🐷", name: "Brick walls", hours: 3, strength: 90 },
  { seller: "Iggy", emoji: "🐷", name: "Reinforced brick walls", hours: 5, strength: 105 }
];
var roofOptions = [
  { seller: "Wiggy (you)", emoji: "🐷", name: "Straw roof", hours: 1, strength: 5 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Reinforced straw roof", hours: 3, strength: 15 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Stick roof", hours: 4, strength: 25 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Reinforced stick roof", hours: 6, strength: 35 },
  { seller: "Wiggy (you)", emoji: "🐷", name: "Brick roof (working slowly)", hours: 8, strength: 45 },
  { seller: "Melvin", emoji: "🐷", name: "Stick roof", hours: 1, strength: 25 },
  { seller: "Melvin", emoji: "🐷", name: "Reinforced stick roof", hours: 2, strength: 35 },
  { seller: "Iggy", emoji: "🐷", name: "Brick roof", hours: 3, strength: 45 },
  { seller: "Iggy", emoji: "🐷", name: "Reinforced brick roof", hours: 5, strength: 55 }
];
var day2WallSelection = 0;
var day2RoofSelection = 0;

/** Explain the opportunity cost of spending the given number of hours. */
function costBubble(hours) {
  return '<div class="bubble">' + hours + ' hours spent = ' + (hours / 2) + ' straw houses worth of time</div>';
}

/** Show the first-day house choices. */
function level1() {
  var html = levelHeader(0) + '<div class="box"><b>Day 1</b><br>You are Wiggy with 10 hour-tokens. Pick a house. The wolf huff is a secret!<br><br>';
  for (var i = 0; i < 3; i++) {
    html += '<button class="btn" onclick="night1(' + i + ')">' + houseNames[i] + '<br>' + houseHours[i] + 'h</button>';
  }
  render(html + '</div>');
}

/** Resolve the first night and reveal the next-day challenge. */
function night1(i) {
  var text = houseStrength[i] > 60 ? "survived!" : "blew away!";
  render(levelHeader(0) + '<div class="box"><b>Night 1</b><br>The wolf huffs (60)...' + costBubble(houseHours[i]) +
    'Your ' + houseNames[i] + ' house (strength ' + houseStrength[i] + ') ' + text + '<br><br>' +
    'Gossip: tonight the wolf can blow up to 100, and no single-material house will hold.<br>' +
    '<button class="btn" onclick="day2()">DAY 2</button></div>');
}

/** Render clickable building choices from Wiggy and her trading partners. */
function day2OptionButtons(list, part, selected) {
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var choice = list[i];
    var selectedClass = i === selected ? " selected" : "";
    html += '<button type="button" class="day2-option' + selectedClass +
      '" aria-pressed="' + (i === selected) + '" onclick="selectDay2Option(\'' + part + '\',' + i + ')">' +
      '<span class="day2-seller">' + choice.emoji + ' ' + choice.seller + '</span>' +
      '<b>' + choice.name + '</b><span>' + choice.hours + 'h · strength ' + choice.strength + '</span></button>';
  }
  return html;
}

/** Let the player combine wall and roof materials within the time budget. */
function day2() {
  day2WallSelection = 0;
  day2RoofSelection = 0;
  render(levelHeader(0) + '<div class="box"><b>Day 2</b><br>You have 10 hours to build walls and a roof. ' +
    'Choose a plan from Wiggy, or trade with Melvin for sticks and Iggy for bricks. ' +
    'Sturdier builds add strength but take more time. Reach strength 100 or more.<br><br>' +
    '<b>Choose your walls</b><div class="day2-options" id="wallOptions">' +
    day2OptionButtons(wallOptions, "wall", day2WallSelection) + '</div>' +
    '<b>Choose your roof</b><div class="day2-options" id="roofOptions">' +
    day2OptionButtons(roofOptions, "roof", day2RoofSelection) + '</div>' +
    '<div id="info"></div></div>');
  updateDay2();
}

/** Select a wall or roof card and refresh the live construction summary. */
function selectDay2Option(part, index) {
  if (part === "wall") day2WallSelection = index;
  else day2RoofSelection = index;
  updateDay2();
}

/** Recalculate the time and strength of the selected building materials. */
function updateDay2() {
  var wall = wallOptions[day2WallSelection];
  var roof = roofOptions[day2RoofSelection];
  var hours = wall.hours + roof.hours;
  var power = wall.strength + roof.strength;
  var html = '<div class="bubble">' + wall.emoji + ' ' + wall.seller + ' supplies ' + wall.name +
    '<br>' + roof.emoji + ' ' + roof.seller + ' supplies ' + roof.name + '</div>' +
    costBubble(hours) + 'Hours: ' + hours + '/10<br>House strength: ' + power + '/100 needed<br>';
  if (hours > 10) html += 'That plan takes too long. Choose a faster wall or roof.';
  else {
    if (power < 100) html += 'The house needs more strength. Try a stronger option or trade with a pig who makes it faster.<br>';
    else html += 'This plan can withstand the wolf!<br>';
    html += '<button class="btn" onclick="night2(' + power + ')">TEST THE HOUSE</button>';
  }
  document.getElementById("wallOptions").innerHTML = day2OptionButtons(wallOptions, "wall", day2WallSelection);
  document.getElementById("roofOptions").innerHTML = day2OptionButtons(roofOptions, "roof", day2RoofSelection);
  document.getElementById("info").innerHTML = html;
}

/** Resolve the second night and explain the result of the trade choices. */
function night2(power) {
  var win = power >= 100;
  var message;
  if (win) message = "The wolf huffs (100) but your house (" + power + ") stands! Iggy is fast at bricks, Melvin at sticks and Wiggy at straw. By trading, everyone saves time (comparative advantage).";
  else message = "Strength " + power + " was not enough. Hint: trade for what the others make fastest.";
  render(levelHeader(0) + resultBox(0, win, message));
}