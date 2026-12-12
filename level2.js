/**
 * Cinderella's level models supply and demand by letting the player set
 * cheese wages for dress-making mouse crews across changing market rounds.
 */
// name, girls, number of mouse crews
var crewRounds = [
  ["Round 1: Free play", 100, 5],
  ["Round 2: Prince Charming invites 20 more girls", 120, 5],
  ["Round 3: 5 more mouse crews arrive", 120, 5],
  ["Final round: everything together", 140, 5]
];
var crewRound = 0;
var crews = [];
var pays = [];
var girls = 0;

/** Calculate one crew's output at the selected wage. */
function dressesMade(crew, pay) {
  if (pay >= crew.min) return crew.speed * (1 + pay - crew.min);
  return 0;
}

/** Start the first dress-market round. */
function level2() {
  crewRound = 0;
  startCrewRound();
}

/** Initialize crews and render the current market round. */
function startCrewRound() {
  var round = crewRounds[crewRound];
  var count = round[2];
  girls = round[1];
  crews = [];
  pays = [];
  for (var i = 0; i < count; i++) {
    crews.push({ min: 3 + Math.round(i * 12 / (count - 1)), speed: 2 + (i * 7) % 3 });
    pays.push(5);
  }
  var html = levelHeader(1) + '<div class="box"><b>' + round[0] + '</b><br>Girls: ' + girls + ' | Mouse crews: ' + count +
    '<br>Pay each crew (cheese per dress) so the dresses match the girls (up to 5 off).</div><div class="box">';
  for (var i = 0; i < count; i++) {
    html += 'Crew ' + (i + 1) + ' (min ' + crews[i].min + ') <input type="range" min="1" max="20" value="5" oninput="changePay(' + i + ', this.value)"> <b id="pay' + i + '"></b><br>';
  }
  render(html + '</div><div class="box" id="status"></div>');
  updateCrewStatus();
}

/** Save a crew's wage and refresh the market outcome. */
function changePay(i, value) {
  pays[i] = Number(value);
  updateCrewStatus();
}

/** Recalculate dress supply, total wage cost, and market balance. */
function updateCrewStatus() {
  var dresses = 0;
  var cost = 0;
  for (var i = 0; i < crews.length; i++) {
    var made = dressesMade(crews[i], pays[i]);
    dresses += made;
    cost += made * pays[i];
    document.getElementById("pay" + i).innerHTML = pays[i] + " cheese = " + made + " dresses";
  }
  var difference = dresses - girls;
  var html = 'Dresses: ' + dresses + ' / ' + girls + '<br>Cheese cost: ' + cost + '<br>';
  if (Math.abs(difference) <= 5) {
    html += 'Perfect balance!<br><button class="btn" onclick="nextCrewRound()">NEXT</button>';
  } else if (difference > 0) {
    html += 'Too many dresses: they pile up and your purse drains.';
  } else {
    html += 'Too few dresses: the queue grows and a crow sells dresses on the black market.';
  }
  document.getElementById("status").innerHTML = html;
}

/** Advance to the next market scenario or finish the level. */
function nextCrewRound() {
  if (crewRound < 3) {
    crewRound++;
    startCrewRound();
  } else {
    render(levelHeader(1) + resultBox(1, true, "Too high a price gives a surplus, too low gives a shortage. Where they balance is the equilibrium."));
  }
}