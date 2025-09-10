// Enhanced typing speed test with multiple improvements
const passages = [
  "The quick brown fox jumps over the lazy dog. This is a commonly used sentence because it contains all the letters of the English alphabet, making it a pangram.",
  "Typing fast is a useful skill in the digital age. With the increasing reliance on technology for communication, being proficient at typing can save you time and make you more productive.",
  "Practice makes perfect, so keep on typing! The more you type, the more comfortable you will become with the keyboard, and the faster you will be able to type accurately.",
  "A journey of a thousand miles begins with a single step. This ancient Chinese proverb reminds us that every achievement starts with a decision to take the first step, no matter how small.",
  "JavaScript adds interactivity to web pages. It allows developers to create dynamic content such as animations, forms, and interactive elements that respond to user actions.",
  "Always remember to take breaks while typing. Prolonged typing without breaks can cause strain on your hands and wrists, so it's important to pause and stretch regularly."
];

let currentText = "";
let currentCharIndex = 0;
let selectedTime = 60;
let timer, countdownInterval, wpmInterval;
let history = JSON.parse(localStorage.getItem("typingHistory") || "[]");
let trainerProgress = JSON.parse(localStorage.getItem("trainerProgress") || "{}");
if (!trainerProgress.chapters) {
  trainerProgress = { chapters: {}, completed: 0 };
}

function initializeUser() {
  const user = localStorage.getItem("username") || "Guest";
  document.getElementById("loggedInUser").textContent = `👤 ${user}`;
  updateClock();
  setInterval(updateClock, 1000);
  showAdminResults(); // show if user is admin
}

function updateClock() {
  const now = new Date();
  document.getElementById("liveClock").textContent = `🕒 ${now.toLocaleTimeString()}`;
}

function getRandomText() {
  return passages[Math.floor(Math.random() * passages.length)];
}

function startTest() {
  currentText = getRandomText();
  currentCharIndex = 0;
  document.getElementById("displayText").innerHTML = "";
  document.getElementById("hiddenInput").value = "";
  document.getElementById("hiddenInput").focus();

  const existingProgress = document.getElementById("progressBar");
  if (existingProgress) existingProgress.remove();

  const progressContainer = document.createElement("div");
  progressContainer.style.width = "100%";
  progressContainer.style.height = "5px";
  progressContainer.style.backgroundColor = "#444";
  progressContainer.style.borderRadius = "5px";
  progressContainer.style.margin = "10px 0";
  progressContainer.id = "progressBar";

  const progressBar = document.createElement("div");
  progressBar.style.width = "0%";
  progressBar.style.height = "100%";
  progressBar.style.backgroundColor = "#4CAF50";
  progressBar.style.borderRadius = "5px";
  progressBar.style.transition = "width 0.1s";
  progressBar.id = "progressIndicator";

  progressContainer.appendChild(progressBar);
  document.getElementById("textToType").prepend(progressContainer);

  for (let char of currentText) {
    const span = document.createElement("span");
    span.textContent = char;
    span.style.color = "gray";
    span.style.position = "relative";
    document.getElementById("displayText").appendChild(span);
  }

  selectedTime = parseInt(document.getElementById("timeSelect").value);
  document.getElementById("timerDisplay").textContent = `Time Left: ${selectedTime}s`;
  document.getElementById("realTimeWPM").textContent = "Current Speed: 0 WPM";

  ["result", "accuracy", "correctWords", "classification", "typedOutput"].forEach(id => {
    document.getElementById(id).textContent = "";
  });

  clearTimeout(timer);
  clearInterval(countdownInterval);
  clearInterval(wpmInterval);

  timer = setTimeout(endTest, selectedTime * 1000);

  let timeLeft = selectedTime;
  countdownInterval = setInterval(() => {
    timeLeft--;
    document.getElementById("timerDisplay").textContent = `Time Left: ${timeLeft}s`;
    if (timeLeft <= 0) clearInterval(countdownInterval);
  }, 1000);

  let lastWordCount = 0;
  let lastUpdateTime = Date.now();
  wpmInterval = setInterval(() => {
    const typedText = getTypedText();
    const now = Date.now();
    const timeElapsed = (now - lastUpdateTime) / 60000;
    const wordsTyped = typedText.split(/\s+/).length - lastWordCount;
    const currentWPM = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;

    document.getElementById("realTimeWPM").textContent = `Current Speed: ${currentWPM} WPM`;
    lastWordCount = typedText.split(/\s+/).length;
    lastUpdateTime = now;
  }, 2000);
}

function getTypedText() {
  return [...document.getElementById("displayText").childNodes]
    .slice(0, currentCharIndex)
    .map(span => span.textContent)
    .join("");
}

function checkInputChar(e) {
  const key = e.key;
  if (key.length !== 1 || currentCharIndex >= currentText.length) return;

  const expectedChar = currentText[currentCharIndex];
  const displaySpan = document.getElementById("displayText").childNodes[currentCharIndex];

  if (key === expectedChar) {
    displaySpan.style.color = "#4CAF50";
    displaySpan.style.textDecoration = "none";
    displaySpan.style.backgroundColor = "transparent";
  } else {
    displaySpan.style.color = "#FF5252";
    displaySpan.style.textDecoration = "underline wavy";
    displaySpan.style.backgroundColor = "rgba(255, 82, 82, 0.1)";
  }

  displaySpan.textContent = key;
  currentCharIndex++;

  const progress = (currentCharIndex / currentText.length) * 100;
  const progressIndicator = document.getElementById("progressIndicator");
  if (progressIndicator) {
    progressIndicator.style.width = `${progress}%`;
  }

  document.getElementById("hiddenInput").value = "";
}

function endTest() {
  clearInterval(countdownInterval);
  clearInterval(wpmInterval);
  document.getElementById("hiddenInput").blur();
  document.getElementById("timerDisplay").textContent = "Time's up!";

  const typedText = getTypedText();
  const typedWords = typedText.split(/\s+/).filter(w => w.length > 0);
  let correctChars = 0;
  for (let i = 0; i < typedText.length && i < currentText.length; i++) {
    if (typedText[i] === currentText[i]) correctChars++;
  }

  const wpm = Math.round((typedWords.length / selectedTime) * 60);
  const accuracy = typedText.length > 0 ? ((correctChars / typedText.length) * 100).toFixed(2) : 0;

  let level = "Beginner";
  if (wpm >= 40) level = "Pro";
  else if (wpm >= 30) level = "Intermediate";

  document.getElementById("result").textContent = `You typed at ${wpm} WPM.`;
  document.getElementById("accuracy").textContent = `Accuracy: ${accuracy}%`;
  document.getElementById("correctWords").textContent = `Typed Words: ${typedWords.length}`;
  document.getElementById("classification").textContent = `Level: ${level}`;
  document.getElementById("typedOutput").textContent = `Typed Text: ${typedText.substring(0, 100)}${typedText.length > 100 ? "..." : ""}`;

  history.push({ wpm, accuracy: parseFloat(accuracy), timestamp: Date.now(), level });
  localStorage.setItem("typingHistory", JSON.stringify(history.slice(-20)));

  const username = localStorage.getItem("username");
  if (username && username.toLowerCase() === "admin") {
    const adminData = JSON.parse(localStorage.getItem("adminResults") || "[]");
    adminData.push({ wpm, accuracy, level, time: new Date().toLocaleString() });
    localStorage.setItem("adminResults", JSON.stringify(adminData.slice(-20)));
  }

  renderPerformanceChart();
}

function showAdminResults() {
  const username = localStorage.getItem("username");
  if (username && username.toLowerCase() === "admin") {
    const results = JSON.parse(localStorage.getItem("adminResults") || "[]");
    if (results.length === 0) return;

    let html = "<h3>Past Results (Admin)</h3><table><tr><th>Time</th><th>WPM</th><th>Accuracy</th><th>Level</th></tr>";
    for (let r of results) {
      html += `<tr><td>${r.time}</td><td>${r.wpm}</td><td>${r.accuracy}%</td><td>${r.level}</td></tr>`;
    }
    html += "</table>";

    const section = document.createElement("div");
    section.classList.add("admin-results");
    section.innerHTML = html;
    document.querySelector(".container").appendChild(section);
  }
}

// Event Listeners
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("startBtn")?.addEventListener("click", startTest);
  document.getElementById("hiddenInput")?.addEventListener("keydown", checkInputChar);
  document.getElementById("toggleTheme")?.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
  });
  document.getElementById("mode")?.addEventListener("change", (e) => {
    const mode = e.target.value;
    document.getElementById("speedTestSection")?.classList.toggle("hidden", mode !== "speed");
    document.getElementById("keyboardTrainerSection")?.classList.toggle("hidden", mode !== "trainer");
    if (mode === "trainer") renderChapters();
  });

  initializeUser();
});


// Enhanced Keyboard Trainer
const chapters = [
  { id: "basic", title: "Chapter 1: Basic Combos", combos: ["th", "sh", "ch", "ing", "str"] },
  { id: "mixed", title: "Chapter 2: Mixed Case", combos: ["Th", "InG", "Sh", "TrY", "QU"] },
  { id: "suffixes", title: "Chapter 3: Common Suffixes", combos: ["tion", "ment", "ness", "able", "ful"] },
  { id: "prefixes", title: "Chapter 4: Common Prefixes", combos: ["un", "re", "pre", "dis", "mis"] },
  { id: "symbols", title: "Chapter 5: Special Characters", combos: ["@", "#", "$", "%", "&"] },
  { id: "numbers", title: "Chapter 6: Number Combos", combos: ["123", "456", "789", "101", "202"] }
];

function renderChapters() {
  const container = document.getElementById("trainerChapters");
  if (!container) return;

  container.innerHTML = "<h3>Select a Chapter</h3>";

  chapters.forEach((ch, index) => {
    const div = document.createElement("div");
    div.className = "keyboard-key";
    div.textContent = ch.title;

    if (trainerProgress.chapters && trainerProgress.chapters[ch.id]) {
      const checkmark = document.createElement("span");
      checkmark.textContent = " ✓";
      checkmark.style.color = "#4CAF50";
      div.appendChild(checkmark);
    }

    div.onclick = () => {
      if (index > 0 && (!trainerProgress.chapters || !trainerProgress.chapters[chapters[index - 1].id])) {
        alert("Please complete the previous chapter first!");
        return;
      }
      startTrainerCombo(ch);
    };
    container.appendChild(div);
  });
}

function startTrainerCombo(chapter) {
  let currentIndex = 0;
  let errors = 0;
  const startTime = Date.now();

  const trainerInput = document.getElementById("trainerInput");
  const keyInstruction = document.getElementById("keyInstruction");
  const trainerStats = document.getElementById("trainerStats");

  if (!trainerInput || !keyInstruction || !trainerStats) return;

  trainerInput.value = "";
  keyInstruction.textContent = `Type: ${chapter.combos[currentIndex]}`;
  trainerInput.disabled = false;
  trainerInput.focus();
  trainerStats.textContent = "";

  trainerInput.oninput = function () {
    const input = this.value.trim();
    if (input.endsWith(chapter.combos[currentIndex])) {
      currentIndex++;
      if (currentIndex >= chapter.combos.length) {
        const timeTaken = ((Date.now() - startTime) / 1000).toFixed(1);
        const errorRate = (errors / chapter.combos.length).toFixed(1);

        trainerStats.innerHTML = `
          <p>Chapter completed in ${timeTaken} seconds</p>
          <p>Average errors per combo: ${errorRate}</p>
        `;

        this.disabled = true;
        if (!trainerProgress.chapters) {
          trainerProgress.chapters = {};
        }
        trainerProgress.chapters[chapter.id] = true;
        trainerProgress.completed++;
        localStorage.setItem("trainerProgress", JSON.stringify(trainerProgress));

        setTimeout(() => {
          alert(`Chapter Completed!\nTime: ${timeTaken}s\nErrors: ${errors}`);
          renderChapters();
        }, 100);
      } else {
        this.value = "";
        keyInstruction.textContent = `Type: ${chapter.combos[currentIndex]}`;
      }
    } else if (input.length > chapter.combos[currentIndex].length) {
      errors++;
      this.value = "";
    }
  };
}