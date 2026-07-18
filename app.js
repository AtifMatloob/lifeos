const defaultTasks = [
  { title: "Send the proposal to Acme", detail: "Focus · 35 min", area: "work", done: false },
  { title: "Book your annual health check", detail: "Wellbeing · 10 min", area: "wellbeing", done: false },
  { title: "Pick up dry cleaning", detail: "Home · On your way back", area: "home", done: false },
  { title: "Call Mum after dinner", detail: "People · 15 min", area: "people", done: false }
];

const stored = localStorage.getItem("lifeos-tasks");
let tasks = stored ? JSON.parse(stored) : defaultTasks;
const taskList = document.getElementById("taskList");
const progressLabel = document.getElementById("progressLabel");
const toast = document.getElementById("toast");
const taskModal = document.getElementById("taskModal");

function saveTasks() { localStorage.setItem("lifeos-tasks", JSON.stringify(tasks)); }
function showToast(message) { toast.textContent = message; toast.classList.add("show"); clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2600); }
function renderTasks() {
  const visible = tasks.slice(0, 5);
  taskList.innerHTML = visible.map((task, index) => `
    <div class="task ${task.done ? "done" : ""}">
      <input class="task-check" type="checkbox" ${task.done ? "checked" : ""} data-index="${index}" aria-label="Mark ${task.title} complete" />
      <div class="task-body"><strong>${task.title}</strong><small>${task.detail}</small></div>
      <span class="task-tag">${task.area}</span>
    </div>`).join("");
  const complete = tasks.filter(task => task.done).length;
  progressLabel.textContent = `${complete} of ${tasks.length}`;
  document.querySelectorAll(".task-check").forEach(check => check.addEventListener("change", event => {
    const task = tasks[Number(event.target.dataset.index)];
    task.done = event.target.checked;
    saveTasks(); renderTasks();
    if (task.done) showToast("Lovely. One less thing to hold in your head.");
  }));
}

function setDate() {
  document.getElementById("todayDate").textContent = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short" }).format(new Date());
  const hour = new Date().getHours();
  document.getElementById("timeGreeting").textContent = `${hour < 12 ? "GOOD MORNING" : hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING"}, ATIF`;
}

document.getElementById("openTaskModal").addEventListener("click", () => { taskModal.showModal(); document.getElementById("taskInput").focus(); });
document.getElementById("addHomeTask").addEventListener("click", () => {
  tasks.unshift({ title: "Order water purifier filters", detail: "Home · Before Sunday", area: "home", done: false }); saveTasks(); renderTasks(); showToast("Added to your day. We’ll keep it light.");
});
document.getElementById("taskForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("taskInput"); const area = document.getElementById("areaInput").value;
  const detailMap = { home: "Home · When convenient", wellbeing: "Wellbeing · A small step", people: "People · Make a moment", money: "Money · Keep it clear", work: "Focus · Make progress" };
  tasks.unshift({ title: input.value.trim(), detail: detailMap[area], area, done: false }); saveTasks(); renderTasks(); taskModal.close(); input.value = ""; showToast("Added. Your plan has made room for it.");
});

const moodResponses = { drained: "A softer day is still a good day. We’ve reduced the pressure.", low: "Thanks for checking in. Start with the smallest useful thing.", good: "Feeling good. Let’s protect that energy.", great: "Beautiful. This could be a good day for something meaningful." };
document.querySelectorAll(".mood-picker button").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".mood-picker button").forEach(item => item.classList.remove("selected")); button.classList.add("selected");
  document.getElementById("moodResponse").textContent = moodResponses[button.dataset.mood]; localStorage.setItem("lifeos-mood", button.dataset.mood);
}));

document.querySelectorAll(".nudge-button").forEach(button => button.addEventListener("click", () => showToast(`${button.dataset.nudge} is on your mind. We’ve prepared a gentle reminder.`)));
document.getElementById("protectEvening").addEventListener("click", event => { event.currentTarget.textContent = "Evening protected ✓"; event.currentTarget.disabled = true; showToast("Your evening is yours. We’ll keep it clear."); });
document.getElementById("openMoney").addEventListener("click", () => showToast("You’re on track. Dining is the only category close to its limit."));
document.getElementById("refreshPlan").addEventListener("click", () => {
  const plans = ["You have a full afternoon, so we’ve kept the morning spacious. One important task, one thing for you, and enough breathing room to make both happen.", "Today has room for progress, not perfection. Start with the proposal, then leave your errand for the journey home.", "Your day is already carrying enough. We’ve grouped the small things and protected a slower evening."];
  const brief = document.getElementById("briefCopy"); brief.textContent = plans[(plans.indexOf(brief.textContent) + 1) % plans.length]; showToast("Your daily brief has been refreshed.");
});
document.getElementById("focusButton").addEventListener("click", () => { document.body.classList.toggle("focus-mode"); showToast(document.body.classList.contains("focus-mode") ? "Focus mode on. One thing at a time." : "Focus mode off."); });
document.getElementById("menuButton").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("open"));
document.getElementById("profileButton").addEventListener("click", () => showToast("Your life, your pace. Profile settings are coming next."));
document.getElementById("showAllTasks").addEventListener("click", () => { taskList.innerHTML = ""; tasks.forEach((task, index) => taskList.insertAdjacentHTML("beforeend", `<div class=\"task ${task.done ? "done" : ""}\"><input class=\"task-check\" type=\"checkbox\" ${task.done ? "checked" : ""} data-index=\"${index}\"><div class=\"task-body\"><strong>${task.title}</strong><small>${task.detail}</small></div><span class=\"task-tag\">${task.area}</span></div>`)); document.querySelectorAll(".task-check").forEach(check => check.addEventListener("change", event => { tasks[Number(event.target.dataset.index)].done = event.target.checked; saveTasks(); renderTasks(); })); });

const savedMood = localStorage.getItem("lifeos-mood");
if (savedMood) document.querySelector(`[data-mood="${savedMood}"]`)?.click();
setDate(); renderTasks();
