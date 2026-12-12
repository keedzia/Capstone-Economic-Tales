/**
 * The Princess and the Pea level uses imperfect evidence and tests to
 * introduce decision-making under uncertainty.
 */
// question, right answer, wrong answer
var questionBank = [
  ["Who wrote The Wealth of Nations?", "Adam Smith", "John Keynes"],
  ["Which country had the 1630s Tulip Mania?", "The Netherlands", "Portugal"],
  ["What does GDP measure?", "Value of goods and services made in a country", "The number of workers"],
  ["What is Adam Smith's famous force guiding markets?", "The invisible hand", "The golden hand"],
  ["What is opportunity cost?", "The value of the next best option you give up", "The price on the tag"],
  ["Who wrote the General Theory (1936)?", "John Maynard Keynes", "Karl Marx"],
  ["What is inflation?", "A general rise in prices over time", "A fall in unemployment"],
  ["What is scarcity?", "Wants are bigger than the resources to meet them", "Having too much money"]
];
var visitorNames = ["Anna", "Bea", "Cora", "Dalia", "Elsa", "Fay", "Gwen", "Hana"];
var visitors = [];

/** Randomize the order of the items in a list in place. */
function shuffle(list) {
  return list.sort(function () { return Math.random() - 0.5; });
}

/** Update a small text label used beside a range input. */
function showValue(id, value) {
  document.getElementById(id).innerHTML = value;
}

/** Generate visitors and show their economics-question answers. */
function level5() {
  visitors = [];
  for (var i = 0; i < 8; i++) {
    var real = i < 4;
    var questions = shuffle(questionBank.slice()).slice(0, 2);
    var answers = [];
    for (var j = 0; j < 2; j++) {
      var chance = real ? 0.9 : 0.3;
      var answer = Math.random() < chance ? questions[j][1] : questions[j][2];
      answers.push([questions[j][0], answer]);
    }
    visitors.push({ name: visitorNames[i], real: real, answers: answers });
  }
  shuffle(visitors);
  var html = levelHeader(4) + '<div class="box"><b>Round 1: Throne room</b><br>8 visitors say they are princesses (4 are real). ' +
    'Read their answers and rate each from 0 to 10. The lowest score is thrown out.</div>';
  for (var i = 0; i < visitors.length; i++) {
    html += '<div class="box"><b>' + visitors[i].name + '</b>';
    for (var j = 0; j < 2; j++) html += '<br>Q: ' + visitors[i].answers[j][0] + '<br>A: ' + visitors[i].answers[j][1];
    html += '<br>Score <input type="range" id="score' + i + '" min="0" max="10" value="5" oninput="showValue(\'scoreText' + i + '\', this.value)"> <b id="scoreText' + i + '">5</b></div>';
  }
  render(html + '<div class="box"><button class="btn" onclick="throwOutLowest()">THROW OUT THE LOWEST</button></div>');
}

/** Remove the lowest-rated visitor and prepare the mattress test. */
function throwOutLowest() {
  var lowest = 0;
  for (var i = 1; i < visitors.length; i++) {
    if (Number(document.getElementById("score" + i).value) < Number(document.getElementById("score" + lowest).value)) lowest = i;
  }
  var gone = visitors.splice(lowest, 1)[0];
  var impostors = 0;
  for (var i = 0; i < visitors.length; i++) if (!visitors[i].real) impostors++;
  var html = levelHeader(4) + '<div class="box">' + gone.name + ' leaves the castle. She was ' + (gone.real ? "a real princess." : "an impostor.") +
    '<br>Impostors left: ' + impostors + ' of ' + visitors.length + '</div>' +
    '<div class="box"><b>Round 2: Pea test</b><br>Test up to 4 visitors. Choose mattresses (1-25). Princesses feel the pea through 20 or fewer, impostors only through 8 or fewer.<br><br>';
  for (var i = 0; i < visitors.length; i++) {
    html += '<label><input type="checkbox" id="test' + i + '"> ' + visitors[i].name + '</label> ' +
      '<input type="range" id="mattress' + i + '" min="1" max="25" value="10" oninput="showValue(\'mattressText' + i + '\', this.value)"> <b id="mattressText' + i + '">10</b><br>';
  }
  render(html + '<button class="btn" onclick="runPeaTest()">SLEEP</button></div>');
}

/** Show test results and ask the player to choose three princesses. */
function runPeaTest() {
  var report = "";
  var tested = 0;
  for (var i = 0; i < visitors.length; i++) {
    if (document.getElementById("test" + i).checked && tested < 4) {
      tested++;
      var mattresses = Number(document.getElementById("mattress" + i).value);
      var limit = visitors[i].real ? 20 : 8;
      var look = mattresses <= limit ? "dark circles and tossing and turning" : "looks rested";
      report += visitors[i].name + " (" + mattresses + " mattresses): I slept badly. (" + look + ")<br>";
    }
  }
  if (tested == 0) report = "No one was tested.";
  var html = levelHeader(4) + '<div class="box"><b>Morning</b><br>Everyone says she slept badly, but only some look it:<br>' + report + '</div>' +
    '<div class="box">Admit exactly 3 real princesses:<br>';
  for (var i = 0; i < visitors.length; i++) {
    html += '<label><input type="checkbox" id="admit' + i + '"> ' + visitors[i].name + '</label><br>';
  }
  render(html + '<button class="btn" onclick="admitPrincesses()">ADMIT</button><div id="message"></div></div>');
}

/** Check the admission choice and finish the level with its result. */
function admitPrincesses() {
  var admitted = 0;
  var real = 0;
  for (var i = 0; i < visitors.length; i++) {
    if (document.getElementById("admit" + i).checked) {
      admitted++;
      if (visitors[i].real) real++;
    }
  }
  if (admitted != 3) {
    document.getElementById("message").innerHTML = "Pick exactly 3.";
    return;
  }
  var win = real == 3;
  var message;
  if (win) message = "Three real princesses! Fun fact: economics began as political economy in the 1700s with Adam Smith.";
  else message = "An impostor slipped in. Princesses answer economics questions well and feel the pea through more mattresses.";
  render(levelHeader(4) + resultBox(4, win, message));
}