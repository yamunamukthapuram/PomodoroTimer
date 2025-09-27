// Elements
const timerEl = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const themeToggle = document.getElementById("themeToggle");
const resetModal = document.getElementById("resetModal");
const resetMinutesInput = document.getElementById("resetMinutes");
const resetSecondsInput = document.getElementById("resetSeconds");
const confirmReset = document.getElementById("confirmReset");
const cancelReset = document.getElementById("cancelReset");
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const sessionBtns = document.querySelectorAll(".session-btn");
const progressCircle = document.getElementById("progress-ring");

let timer;
const sessionDurations = { "Focus":25*60, "Short Break":5*60, "Long Break":15*60 };
let currentSession = "Focus";
let timeLeft = sessionDurations[currentSession];

// Load tasks & sessions
let sessions = JSON.parse(localStorage.getItem("sessions")) || { "Focus":0,"Short Break":0,"Long Break":0 };
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
tasks.forEach(t => addTaskElement(t.text, t.completed, t.priority));

// Chart.js
const ctx = document.getElementById("sessionChart").getContext("2d");
const sessionChart = new Chart(ctx, {
  type:'bar',
  data:{
    labels:["Focus","Short Break","Long Break"],
    datasets:[{ label:'Sessions Completed', data:[sessions.Focus,sessions["Short Break"],sessions["Long Break"]], backgroundColor:['#fdf6e3','#f5e6d3','#c1d3d4'] }]
  },
  options:{ responsive:true, plugins:{ legend:{ display:false } } }
});
function updateChart(){ 
  sessionChart.data.datasets[0].data=[sessions.Focus,sessions["Short Break"],sessions["Long Break"]]; 
  sessionChart.update();
  localStorage.setItem("sessions",JSON.stringify(sessions));
}

// Render time & progress
function renderTime(){
  const m = Math.floor(timeLeft/60);
  const s = timeLeft%60;
  timerEl.textContent = `${m}:${s<10?'0':''}${s}`;
  const duration = sessionDurations[currentSession];
  const progress = ((duration-timeLeft)/duration)*439.82;
  progressCircle.style.strokeDashoffset = 439.82 - progress;
}

// Timer functions
function startTimer(){
  if(timer) return;
  timer = setInterval(()=>{
    if(timeLeft>0){ timeLeft--; renderTime(); }
    else{
      clearInterval(timer); timer=null;
      showNotification(`${currentSession} session complete!`);
      if(currentSession==="Focus") alert("Focus session completed!");
      sessions[currentSession]++;
      updateChart();
    }
  },1000);
}
function pauseTimer(){ clearInterval(timer); timer=null; }

// Connect buttons
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);

// Keyboard shortcuts
document.addEventListener("keypress", (e)=>{
  if(e.key.toLowerCase()==="s") startBtn.click();
  if(e.key.toLowerCase()==="p") pauseBtn.click();
  if(e.key.toLowerCase()==="r") resetBtn.click();
});

// Session buttons
sessionBtns.forEach(btn=>{
  btn.addEventListener("click",()=>{
    sessionBtns.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    currentSession=btn.dataset.type;
    timeLeft=sessionDurations[currentSession];
    document.getElementById("timer-label").textContent=currentSession;
    renderTime();
    pauseTimer();
  });
});

// Reset
resetBtn.addEventListener("click",()=>resetModal.style.display="flex");
confirmReset.addEventListener("click",()=>{
  const m=parseInt(resetMinutesInput.value)||0;
  const s=parseInt(resetSecondsInput.value)||0;
  const total=m*60+s;
  if(total>0){ timeLeft=total; renderTime(); }
  resetModal.style.display="none"; resetMinutesInput.value=""; resetSecondsInput.value="";
});
cancelReset.addEventListener("click",()=>resetModal.style.display="none");

// Theme toggle
themeToggle.addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  const dark=document.body.classList.contains("dark");
  themeToggle.textContent = dark?"💡 Light Mode":"🌙 Dark Mode";
  localStorage.setItem("theme",dark?"dark":"light");
});
if(localStorage.getItem("theme")==="dark"){ document.body.classList.add("dark"); themeToggle.textContent="💡 Light Mode"; }

// Tasks
function addTask(){ 
  const text=taskInput.value.trim(); 
  if(!text) return;
  addTaskElement(text,false,taskPriority.value);
  tasks.push({text:text,completed:false,priority:taskPriority.value});
  localStorage.setItem("tasks",JSON.stringify(tasks));
}
function addTaskElement(text,completed,priority){
  const li=document.createElement("li");
  li.classList.toggle("completed",completed);
  li.innerHTML=`<span>[${priority}] ${text}</span><div>
  <button class="done">✔️</button><button class="delete">❌</button></div>`;
  li.querySelector(".done").addEventListener("click",()=>{
    li.classList.toggle("completed");
    const t=tasks.find(t=>t.text===text);
    if(t) t.completed=!t.completed;
    localStorage.setItem("tasks",JSON.stringify(tasks));
  });
  li.querySelector(".delete").addEventListener("click",()=>{
    li.remove(); tasks=tasks.filter(t=>t.text!==text);
    localStorage.setItem("tasks",JSON.stringify(tasks));
  });
  taskList.appendChild(li);
  taskInput.value="";
}
addTaskBtn.addEventListener("click",addTask);
taskInput.addEventListener("keypress",(e)=>{ if(e.key==="Enter") addTask(); });

// Notifications
function showNotification(message){
  if(Notification.permission==="granted"){ new Notification(message); }
  else if(Notification.permission!=="denied"){ 
    Notification.requestPermission().then(p=>{ if(p==="granted") new Notification(message); });
  }
}

// Initial render
renderTime();
updateChart();
