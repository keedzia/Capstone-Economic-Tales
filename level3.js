/**
 * Rapunzel's level explores monopoly pricing, competition, repeated pricing,
 * and price regulation in the rampion market.
 */
var rampionRound = 0;
var dayRows = [];
var rivalPrice = 20;
var rampionIntro = [
  "Round 1: Monopoly. You are the only seller (growing costs 2 coins).",
  "Round 2: A rival opens next door at 20 coins. Buyers go to the cheaper garden (a few stay loyal).",
  "Round 3: 10 days. The rival copies your price from yesterday. Lock in a price each day.",
  "Round 4: Royal Rampion Regulator. Set a price cap."
];

/** Estimate how many couples buy at a given market price. */
function couplesBuying(price) {
  if (price > 50) return 0;
  return Math.max(0, Math.min(100, 100 - Math.ceil((price - 10) / 0.4)));
}

/** Estimate the seller's customers when competing against another price. */
function couplesFor(mine, other) {
  if (mine < other) return couplesBuying(mine);
  if (mine == other) return couplesBuying(mine) / 2;
  return couplesBuying(mine) * 0.1;
}

/** Calculate buyer surplus at a given price. */
function surplus(price) {
  var total = 0;
  for (var i = 0; i < 100; i++) {
    var willing = 10 + 0.4 * i;
    if (willing >= price) total += willing - price;
  }
  return total;
}

/** Express buyer surplus as a percentage of the low-price benchmark. */
function happiness(price) {
  return Math.round(100 * surplus(price) / surplus(2));
}

/** Begin the monopoly-pricing round. */
function level3() {
  rampionRound = 0;
  startRampionRound();
}

/** Reset market history and render the current pricing scenario. */
function startRampionRound() {
  dayRows = [];
  rivalPrice = 20;
  render(levelHeader(2) + '<div class="box">' + rampionIntro[rampionRound] + '</div>' +
    '<div class="box">Price <input id="price" type="range" min="2" max="50" value="26" oninput="updateRampion()"> <b id="priceText"></b>' +
    '<div id="info"></div></div>');
  updateRampion();
}

/** Update the market results shown for the selected price. */
function updateRampion() {
  var price = Number(document.getElementById("price").value);
  var html = "";
  document.getElementById("priceText").innerHTML = price + " coins";
  if (rampionRound == 0) {
    var n = couplesBuying(price);
    html = "Couples buying: " + n + "<br>Profit: " + (price - 2) * n + "<br>Happiness: " + happiness(price) + "%<br>" +
      '<button class="btn" onclick="nextRampionRound()">NEXT</button>';
  } else if (rampionRound == 1) {
    var m = Math.round(couplesFor(price, 20));
    html = "Rival price: 20<br>Your couples: " + m + "<br>Your profit: " + (price - 2) * m + "<br>" +
      '<button class="btn" onclick="nextRampionRound()">NEXT</button>';
  } else if (rampionRound == 2) {
    html = dayHtml();
  } else {
    html = capHtml(price);
  }
  document.getElementById("info").innerHTML = html;
}

/** Render the repeated-pricing history and the next available action. */
function dayHtml() {
  var html = "Rival price today: " + rivalPrice + "<br>";
  if (dayRows.length < 10) {
    html += '<button class="btn" onclick="lockInDay()">LOCK IN DAY ' + (dayRows.length + 1) + '</button>';
  } else {
    html += "Both sellers earned more when prices stayed high. Undercutting only helps for one day.<br>" +
      '<button class="btn" onclick="nextRampionRound()">NEXT</button>';
  }
  if (dayRows.length > 0) {
    html += "<table><tr><th>Day</th><th>You</th><th>Rival</th><th>Your profit</th><th>Rival profit</th></tr>";
    for (var i = 0; i < dayRows.length; i++) {
      html += "<tr>";
      for (var j = 0; j < 5; j++) html += "<td>" + dayRows[i][j] + "</td>";
      html += "</tr>";
    }
    html += "</table>";
  }
  return html;
}

/** Record today's prices and profits, then make today's price the rival's. */
function lockInDay() {
  var mine = Number(document.getElementById("price").value);
  var a = Math.round(couplesFor(mine, rivalPrice));
  var b = Math.round(couplesFor(rivalPrice, mine));
  dayRows.push([dayRows.length + 1, mine, rivalPrice, (mine - 2) * a, (rivalPrice - 2) * b]);
  rivalPrice = mine;
  updateRampion();
}

/** Show the outcomes of a price cap and the final market-rule summary. */
function capHtml(cap) {
  var price = cap >= 26 ? 26 : cap;
  var n = cap <= 2 ? 0 : couplesBuying(price);
  var html = "Cap " + cap + " gives price " + price + "<br>Couples served: " + n + "<br>Witch profit: " + (price - 2) * n +
    "<br>Happiness: " + (n > 0 ? happiness(price) : 0) + "%<br>";
  if (cap <= 2) html += "The witch stops growing rampion. Shortage!<br>";
  html += "<br>Other rules: splitting the garden gives a price of about 10, 80 couples served and about 800 total profit. " +
    "More gardeners slowly push the price down to 2.<br>" +
    '<button class="btn" onclick="finishRampion()">FINISH</button>';
  return html;
}

/** Advance to the next rampion-market scenario. */
function nextRampionRound() {
  rampionRound++;
  startRampionRound();
}

/** Finish the level and summarize the effects of competition and regulation. */
function finishRampion() {
  render(levelHeader(2) + resultBox(2, true, "A monopolist charges far above cost. Competition pulls prices down and helps buyers. Rules protect buyers, but a cap that is too low creates a shortage."));
}