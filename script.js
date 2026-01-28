const list = document.getElementById("list");
const titleInput = document.getElementById("titleInput");
const dateInput = document.getElementById("dateInput");
const timeInput = document.getElementById("timeInput");
const addBtn = document.getElementById("addBtn");

const rateText = document.getElementById("rateText");
const rateBar = document.getElementById("rateBar");

const editModal = document.getElementById("editModal");
const editTitle = document.getElementById("editTitle");
const editDate = document.getElementById("editDate");
const editTime = document.getElementById("editTime");
const saveEditBtn = document.getElementById("saveEdit");
const cancelEditBtn = document.getElementById("cancelEdit");

let events = JSON.parse(localStorage.getItem("events")) || [];
let editingEvent = null;

/* =====================
  共通
===================== */
function saveEvents() {
  localStorage.setItem("events", JSON.stringify(events));
}

function playSound() {
  const audio = new Audio(
    "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
  );
  audio.play();
}

/* =====================
  追加
===================== */
addBtn.onclick = () => {
  if (!titleInput.value || !dateInput.value || !timeInput.value) return;

  events.push({
    title: titleInput.value,
    date: dateInput.value,
    time: timeInput.value,
    done: false,
    notified30: false,
    notified10: false,
    notified5: false
  });

  saveEvents();
  render();

  titleInput.value = "";
};

/* =====================
  描画
===================== */
function render() {
  list.innerHTML = "";

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const todayEvents = events.filter(e => e.date === today);

  todayEvents.forEach((ev, index) => {
    const card = document.createElement("div");
    card.className = "card" + (ev.done ? " done" : "");

    const eventTime = new Date(`${ev.date}T${ev.time}`);
    const diffMin = Math.floor((eventTime - now) / 60000);

    /* ---- 色判定 ---- */
    if (!ev.done) {
      if (diffMin <= 5 && diffMin >= 0) card.classList.add("warn5");
      else if (diffMin <= 10 && diffMin > 5) card.classList.add("warn10");
      else if (diffMin <= 30 && diffMin > 10) card.classList.add("warn30");
    }

    /* ---- 通知 ---- */
    if (diffMin === 30 && !ev.notified30) {
      playSound();
      ev.notified30 = true;
      saveEvents();
    }
    if (diffMin === 10 && !ev.notified10) {
      playSound();
      ev.notified10 = true;
      saveEvents();
    }
    if (diffMin === 5 && !ev.notified5) {
      playSound();
      ev.notified5 = true;
      saveEvents();
    }

    card.innerHTML = `
      <div>
        <div>${ev.title}</div>
        <div class="time">
          ${ev.time}（残り ${diffMin > 0 ? diffMin : 0} 分）
        </div>
      </div>
      <div>
        <button class="small doneBtn">✔</button>
        <button class="small editBtn">✎</button>
        <button class="small deleteBtn">🗑</button>
      </div>
    `;

    /* ---- 完了 ---- */
    card.querySelector(".doneBtn").onclick = () => {
      ev.done = !ev.done;
      saveEvents();
      render();
    };

    /* ---- 削除 ---- */
    card.querySelector(".deleteBtn").onclick = () => {
      events.splice(index, 1);
      saveEvents();
      render();
    };

    /* ---- 編集 ---- */
    card.querySelector(".editBtn").onclick = () => {
      editingEvent = ev;
      editTitle.value = ev.title;
      editDate.value = ev.date;
      editTime.value = ev.time;
      editModal.classList.remove("hidden");
    };

    list.appendChild(card);
  });

  updateRate(todayEvents);
}

/* =====================
  達成率
===================== */
function updateRate(list) {
  if (list.length === 0) {
    rateText.textContent = "0%";
    rateBar.style.width = "0%";
    return;
  }

  const done = list.filter(e => e.done).length;
  const rate = Math.round((done / list.length) * 100);

  rateText.textContent = rate + "%";
  rateBar.style.width = rate + "%";
}

/* =====================
  編集保存
===================== */
saveEditBtn.onclick = () => {
  editingEvent.title = editTitle.value;
  editingEvent.date = editDate.value;
  editingEvent.time = editTime.value;

  editingEvent.notified30 = false;
  editingEvent.notified10 = false;
  editingEvent.notified5 = false;

  saveEvents();
  editModal.classList.add("hidden");
  render();
};

cancelEditBtn.onclick = () => {
  editModal.classList.add("hidden");
};

/* =====================
  自動更新
===================== */
render();
setInterval(render, 60000);
