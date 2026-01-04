// ===== 狀態變數 =====
let shuffledQuestions = [];
let currentIndex = 0;
let score = 0;
let startTime = 0;
let timerInterval = null;
let userAnswers = [];

// 初始：隱藏測驗＆結果＆計時器
window.onload = () => {
  document.getElementById("quizScreen").style.display = "none";
  document.getElementById("resultScreen").style.display = "none";
  document.getElementById("timer").style.display = "none";
  document.getElementById("progress").style.display = "none";

  // === 動態新增按鈕 (50題 / 全部) ===
  const startScreen = document.getElementById("startScreen");
  
  // 隱藏原本的開始按鈕 (避免重複)
  const oldBtn = startScreen.querySelector("button");
  if(oldBtn) oldBtn.style.display = "none";

  const btnContainer = document.createElement("div");
  btnContainer.style.marginTop = "20px";
  btnContainer.style.textAlign = "center";

  // 設定按鈕樣式
  const btnStyle = "margin: 10px; padding: 15px 30px; font-size: 18px; cursor: pointer; border-radius: 5px; border: 1px solid #ccc; background-color: #f0f0f0;";

  const btn50 = document.createElement("button");
  btn50.textContent = "測驗 50 題";
  btn50.style.cssText = btnStyle;
  btn50.onclick = () => startQuiz(50);

  const btnAll = document.createElement("button");
  btnAll.textContent = `測驗全部 (${questions.length}題)`;
  btnAll.style.cssText = btnStyle;
  btnAll.onclick = () => startQuiz(questions.length);

  btnContainer.appendChild(btn50);
  btnContainer.appendChild(btnAll);
  startScreen.appendChild(btnContainer);
};

// ======================= 開始測驗 =======================
function startQuiz(limit){
  // 根據傳入的 limit 決定題數，若無傳入則預設全部
  const count = (typeof limit === "number") ? limit : questions.length;
  shuffledQuestions = [...questions].sort(() => Math.random() - 0.5).slice(0, count);
  currentIndex = 0;
  score = 0;
  userAnswers = [];

  document.getElementById("startScreen").style.display = "none";
  document.getElementById("quizScreen").style.display = "block";
  document.getElementById("resultScreen").style.display = "none";
  document.getElementById("timer").style.display = "inline-block";
  document.getElementById("progress").style.display = "inline-block";

  startTime = Date.now();
  if(timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 1000);

  showQuestion();
}

function updateTimer(){
  const sec = Math.floor((Date.now() - startTime) / 1000);
  document.getElementById("timer").textContent = `時間：${sec} 秒`;
}

// ======================= 顯示題目 =======================
function showQuestion(){
  const q = shuffledQuestions[currentIndex];
  const total = shuffledQuestions.length;

  document.getElementById("progress").textContent =
  `題目：${currentIndex+1} / ${total}`;

  document.getElementById("questionText").textContent = q.text;
  const choicesDiv = document.getElementById("choices");
  choicesDiv.innerHTML = "";

  let optionOrder = q.options.map((_,i)=>i).sort(()=>Math.random()-0.5);
  let multi = q.correct.length>1;

  optionOrder.forEach(idx=>{
    let label=document.createElement("label");
    let input=document.createElement("input");
    input.type = multi ? "checkbox" : "radio";
    input.name = "choice";
    input.value = idx.toString();

    label.appendChild(input);
    label.appendChild(document.createTextNode(" "+q.options[idx]));
    choicesDiv.appendChild(label);
  });

  // 新增：確認答案按鈕
  document.getElementById("confirmBtn").style.display="inline-block";
  document.getElementById("nextBtn").style.display="none";
}


// =================== 新增功能：按「確認答案」後才判斷 ===================

function confirmAnswer(){
  const q = shuffledQuestions[currentIndex];
  const inputs=document.querySelectorAll("#choices input");
  const selected=[];

  inputs.forEach(i=>{ if(i.checked) selected.push(parseInt(i.value)); });

  if(selected.length===0) return alert("請先選擇答案！");

  const correct=q.correct;
  const isCorrect= selected.length===correct.length
                 && selected.every((v,i)=>correct.includes(v));

  if(isCorrect) score++;

  // 標示紅/綠
  document.querySelectorAll("#choices label").forEach(label=>{
    let val = parseInt(label.querySelector("input").value);
    if(correct.includes(val)) label.classList.add("correct");
    else if(selected.includes(val)) label.classList.add("wrong");

    label.querySelector("input").disabled=true;
  });

  userAnswers.push({question:q,selected,isCorrect});

  // 顯示下一題
  document.getElementById("confirmBtn").style.display="none";
  document.getElementById("nextBtn").style.display="inline-block";
  document.getElementById("nextBtn").onclick=()=>{
    currentIndex++;
    if(currentIndex<shuffledQuestions.length) showQuestion();
    else endQuiz();
  };
}

// ======================= 點選答案立即評分 =======================
function selectAnswer(selectIndex,label){
  const q=shuffledQuestions[currentIndex];
  const correctList=q.correct;
  const isCorrect=correctList.includes(selectIndex);
  if(isCorrect) score++;

  let labels=document.querySelectorAll("#choices label");
  labels.forEach(lb=>{
    let iv= parseInt(lb.querySelector("input").value);
    lb.classList.add( correctList.includes(iv) ? "correct" : "" );
  });

  label.classList.add(isCorrect?"correct":"wrong");

  // 禁止重選
  document.querySelectorAll("#choices input").forEach(i=>i.disabled=true);

  userAnswers.push({
    question:q,
    selected:[selectIndex],
    isCorrect:isCorrect
  });

  // 允許下一題
  let btn=document.getElementById("nextBtn");
  btn.disabled=false;
  btn.style.opacity="1";
  btn.onclick=()=>{
    currentIndex++;
    if(currentIndex<shuffledQuestions.length) showQuestion();
    else endQuiz();
  };
}

// ======================= 結束測驗 =======================
function endQuiz(){
  clearInterval(timerInterval);
  const used=Math.floor((Date.now()-startTime)/1000);
  const total=shuffledQuestions.length;
  const percent=((score/total)*100).toFixed(1);

  document.getElementById("quizScreen").style.display="none";
  document.getElementById("resultScreen").style.display="block";

  document.getElementById("finalScore").textContent=
  `得分：${percent} 分（${score} / ${total} 題）｜耗時 ${used} 秒`;

  let box=document.getElementById("detail");
  box.innerHTML="";

  userAnswers.forEach((ua,i)=>{
    let q=ua.question;
    let wrong=q.correct.map(i=>q.options[i]).join("；");
    let pick=ua.selected.map(i=>q.options[i]).join("；");

    let p=document.createElement("p");
    p.innerHTML=
    `第 ${i+1} 題：${q.text}<br>
    <span class="${ua.isCorrect?"correctText":"wrongText"}">你的答案：${pick}</span><br>
    <span class="correctText">正確答案：${wrong}</span>`;

    box.appendChild(p);
  });
}

// ======================= 重新開始 =======================
function restartQuiz(){
  document.getElementById("resultScreen").style.display="none";
  document.getElementById("startScreen").style.display="block";
  document.getElementById("timer").style.display="none";
  document.getElementById("progress").style.display="none";
}