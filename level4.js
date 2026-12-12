/**
 * Hansel & Gretel's level simulates shared-forest use to demonstrate taxes,
 * resource depletion, and the role of enforceable regulations.
 */
var maxTrees = [20, 40, 40];
var basePrice = [3, 2, 2];
var tolls = [0, 0, 0];
var coinsEarned = 0;

/** Simulate forest growth, harvesting, household income, and witch activity. */
function simulateForest(tax, seasons, rules, coins) {
  var trees = [20, 40, 40];
  var hidden = true;
  var familyIncome = 0;
  var history = [100];
  for (var s = 0; s < seasons; s++) {
    // pay for the rules if there are enough coins
    var on = {};
    if (rules) {
      var cost = 0;
      if (rules.ban) cost += 2;
      if (rules.quota) cost += 3;
      if (rules.night) cost += 4;
      if (rules.days) cost += 1;
      if (coins >= cost) {
        coins -= cost;
        on = rules;
      }
    }
    var x = tax;
    if (rules && !rules.tolls) x = [0, 0, 0];
    var net = [basePrice[0] - x[0], basePrice[1] - x[1], basePrice[2] - x[2]];
    var paths = on.ban ? [1, 2] : [0, 1, 2];
    // the villagers pick the path where a tree earns the most
    var best = -99;
    for (var i = 0; i < paths.length; i++) best = Math.max(best, net[paths[i]]);
    var tied = [];
    for (var i = 0; i < paths.length; i++) if (net[paths[i]] == best) tied.push(paths[i]);
    for (var v = 0; v < 4; v++) {
      var pick = tied[(v + s) % tied.length];
      var cut = 0;
      if (best >= 2) cut = 5;
      else if (best == 1) cut = 3;
      if (on.quota) cut = Math.min(cut, 3);
      if (on.days) cut = (s % 3 == 0) ? cut * 3 : 0;
      cut = Math.min(cut, trees[pick]);
      trees[pick] -= cut;
      coins += cut * x[pick];
      if (v == 3) familyIncome += cut * net[pick];
    }
    // the witch cuts the outer woods, or sneaks into the pines if there is a ban without a night watch
    var witchPath = (on.ban && !on.night) ? 0 : 2;
    trees[witchPath] -= Math.min(5, trees[witchPath]);
    for (var i = 0; i < 3; i++) trees[i] = Math.min(maxTrees[i], Math.ceil(trees[i] * 1.2));
    if (trees[0] < 10) hidden = false;
    history.push(trees[0] + trees[1] + trees[2]);
  }
  return { trees: trees, hidden: hidden, fed: familyIncome / seasons >= 3, coins: coins, history: history, total: trees[0] + trees[1] + trees[2] };
}

/** Format the simulation results for display in the game. */
function forestReport(r) {
  return "Trees: " + r.total + " (" + r.history.join(" > ") + ")<br>" +
    "Old Pines: " + r.trees[0] + " | Trail visibility: " + (100 - r.total) + "%<br>" +
    "House: " + (r.hidden ? "hidden" : "found by the witch") + "<br>" +
    "Family: " + (r.fed ? "fed" : "hungry") + " | Coins: " + r.coins;
}

/** Build a toll selector for one of the three forest paths. */
function tollSelect(i) {
  return '<select id="toll' + i + '"><option>0</option><option>1</option><option>2</option></select>';
}

/** Show the initial tax-setting scenario. */
function level4() {
  render(levelHeader(3) + '<div class="box"><b>Round 1: Taxes</b><br>' +
    'Put up to 4 toll coins on the gates (max 2 per path). Each coin taxes every tree cut by 1 coin. ' +
    'Old Pines pay 3 coins per tree, the other woods 2. The witch ignores prices!<br><br>' +
    'Old Pines ' + tollSelect(0) + '<br>Middle Woods ' + tollSelect(1) + '<br>Outer Woods ' + tollSelect(2) + '<br>' +
    '<button class="btn" onclick="runTaxRound()">WATCH 5 SEASONS</button><div id="info"></div></div>');
}

/** Validate the toll budget and simulate the first five seasons. */
function runTaxRound() {
  var t = [];
  for (var i = 0; i < 3; i++) t.push(Number(document.getElementById("toll" + i).value));
  if (t[0] + t[1] + t[2] > 4) {
    document.getElementById("info").innerHTML = "<br>Only 4 coins!";
    return;
  }
  tolls = t;
  var r = simulateForest(t, 5, null, 0);
  coinsEarned = r.coins;
  document.getElementById("info").innerHTML = "<br>" + forestReport(r) + '<br><button class="btn" onclick="showRegulations()">ROUND 2</button>';
}

/** Let the player choose which forest regulations to fund and enforce. */
function showRegulations() {
  var rules = [["ban", "Ban the Old Pines (2 coins/season)"], ["quota", "Quota: 3 trees each (3 coins)"], ["night", "Night watch (4 coins)"], ["days", "Cutting days: 1 of 3 (1 coin)"], ["tolls", "Keep the tolls (free)"]];
  var html = levelHeader(3) + '<div class="box"><b>Round 2: Regulations</b><br>You have ' + coinsEarned + ' coins. ' +
    'Rules only work while you can pay for them. Survive 10 seasons with 40+ trees, Old Pines 10+ and the family fed.<br><br>';
  for (var i = 0; i < rules.length; i++) {
    html += '<label><input type="checkbox" id="rule_' + rules[i][0] + '"> ' + rules[i][1] + '</label><br>';
  }
  render(html + '<button class="btn" onclick="runRegulations()">WATCH 10 SEASONS</button></div>');
}

/** Run the regulated forest simulation and determine whether it is sustained. */
function runRegulations() {
  var names = ["ban", "quota", "night", "days", "tolls"];
  var rules = {};
  for (var i = 0; i < names.length; i++) rules[names[i]] = document.getElementById("rule_" + names[i]).checked;
  var r = simulateForest(tolls, 10, rules, coinsEarned);
  var win = r.total >= 40 && r.hidden && r.fed;
  var message;
  if (win) message = "Taxes plus enforced rules protect the forest everyone shares.";
  else message = "Hint: a ban needs a night watch, and a quota still leaves the best trees. Taxes alone do not stop the witch.";
  render(levelHeader(3) + '<div class="box">' + forestReport(r) + '</div>' + resultBox(3, win, message));
}