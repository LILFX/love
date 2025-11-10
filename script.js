/* script.js
   Responsible for:
   - Birthday gate
   - Tabs
   - Audio autoplay attempt and fallback
   - Song player controls
   - Proposal flow (Yes/No, date select, types)
   - EmailJS integration
*/

/* --- EmailJS setup --- */
(function(){
  emailjs.init("YOUR_PUBLIC_KEY"); // replace with your EmailJS public key
})();

/* --- config --- */
const magicDate = "23/11"; // accepted magic word
const acceptedVariants = [
  "23/11","23-11","2311","23/11/","23-11-","23.11"
];

document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const gate = document.getElementById("gate");
  const main = document.getElementById("main");
  const enterBtn = document.getElementById("enter-btn");
  const input = document.getElementById("birthday-input");
  const gateFeedback = document.getElementById("gate-feedback");
  const autoplayOverlay = document.getElementById("autoplay-overlay");
  const overlayPlay = document.getElementById("overlay-play");

  const bgMusic = document.getElementById("bg-music");
  const player = document.getElementById("player");
  const playerToggle = document.getElementById("player-toggle");
  const playerTrack = document.getElementById("player-track");

  const tabs = document.querySelectorAll(".tab");
  const contents = document.querySelectorAll(".tab-content");

  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const noFlow = document.getElementById("no-flow");
  const yesFlow = document.getElementById("yes-flow");
  const pleaseBtn = document.getElementById("please-btn");
  const teddyImg = document.getElementById("teddy-img");
  const dateInput = document.getElementById("date-picker");
  const typeBtns = document.querySelectorAll(".type-btn");
  const finalConfirm = document.getElementById("final-confirm");

  // Utility: normalize input for comparison
  function normalizeDateInput(v){
    return v.trim().toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[\/\.\-\\]/g,"/");
  }

  function checkMagic(inputVal){
    const norm = normalizeDateInput(inputVal);
    const simple = norm.replace(/\//g,"");
    return acceptedVariants.includes(inputVal.trim()) || acceptedVariants.includes(norm) || simple === "2311";
  }

  /* --- Autoplay music --- */
  async function tryPlayMusic() {
    if (!bgMusic) return false;
    try {
      bgMusic.volume = 0.7;
      await bgMusic.play();
      hideAutoplayOverlay();
      return true;
    } catch (err) {
      showAutoplayOverlay();
      return false;
    }
  }

  function showAutoplayOverlay(){ autoplayOverlay.classList.remove("hidden"); }
  function hideAutoplayOverlay(){ autoplayOverlay.classList.add("hidden"); }

  overlayPlay?.addEventListener("click", async () => {
    try { await bgMusic.play(); hideAutoplayOverlay(); } catch(e){}
  });

  /* --- Birthday gate --- */
  enterBtn.addEventListener("click", async () => {
    const v = input.value || "";
    if (checkMagic(v)){
      gateFeedback.textContent = "Magic word accepted ♥ Opening...";
      gate.classList.add("hidden");
      main.classList.remove("hidden");
      await tryPlayMusic();
      playerTrack.textContent = "No track loaded";
      startFallingHearts();
    } else {
      gateFeedback.textContent = "Hmm — that's not it. Try the format 23/11 (day/month).";
      gate.classList.remove("shake");
      void gate.offsetWidth;
      gate.classList.add("shake");
      setTimeout(()=>gate.classList.remove("shake"),700);
    }
  });

  input.addEventListener("keydown", (e)=>{ if(e.key==="Enter") enterBtn.click(); });

  /* --- Songs player --- */
  const songButtons = document.querySelectorAll(".song-play");
  let currentSrc = null;
  songButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.src;
      if (!src) return;
      loadAndPlay(src, btn.textContent.trim());
    });
  });

  function loadAndPlay(src, title){
    if (!player) return;
    if (currentSrc === src){
      if (player.paused) player.play();
      else player.pause();
    } else {
      player.src = src;
      player.play().catch(()=>{});
      currentSrc = src;
      playerTrack.textContent = title;
      playerToggle.textContent = "❚❚";
    }
  }

  playerToggle.addEventListener("click", () => {
    if (!player.src) return;
    if (player.paused) { player.play(); playerToggle.textContent = "❚❚"; }
    else { player.pause(); playerToggle.textContent = "►"; }
  });

  player.addEventListener("play", ()=>playerToggle.textContent = "❚❚");
  player.addEventListener("pause", ()=>playerToggle.textContent = "►");

  /* --- Tabs --- */
  tabs.forEach(t => {
    t.addEventListener("click", () => {
      tabs.forEach(x=>x.classList.remove("active"));
      t.classList.add("active");
      const tab = t.dataset.tab;
      contents.forEach(c => c.classList.toggle("active", c.id === tab));
    });
  });

  /* --- Proposal logic --- */
  function showTeddy(){
    const path = "assets/images/teddy.png";
    fetch(path, {method:'HEAD'}).then(res=>{
      if(res.ok){ teddyImg.src = path; teddyImg.alt="Crying teddy"; }
      else { teddyImg.src=""; teddyImg.alt=""; }
    }).catch(()=>{ teddyImg.src=""; teddyImg.alt=""; });
  }
  showTeddy();

  noBtn.addEventListener("click", ()=> {
    noFlow.classList.remove("hidden");
    yesFlow.classList.add("hidden");
    noFlow.classList.add("pop");
    setTimeout(()=>noFlow.classList.remove("pop"),400);
  });

  pleaseBtn?.addEventListener("click", ()=> {
    noFlow.classList.add("hidden");
    tabs.forEach(t=>t.classList.remove("active"));
    const propTab = document.querySelector('.tab[data-tab="proposal"]');
    if (propTab) propTab.classList.add("active");
    contents.forEach(c => c.classList.toggle("active", c.id === "proposal"));
  });

  yesBtn.addEventListener("click", ()=>{
    yesFlow.classList.remove("hidden");
    noFlow.classList.add("hidden");
    finalConfirm.classList.add("hidden");
    burstHearts();
  });

  dateInput.addEventListener("change", ()=>{
    const d = dateInput.value;
    if(d){
      finalConfirm.classList.remove("hidden");
      finalConfirm.textContent = `Saved date: ${d}. Now choose a date type below.`;
    }
  });

  typeBtns.forEach(b=>{
    b.addEventListener("click", ()=>{
      const type = b.dataset.type || b.textContent;
      const d = dateInput.value || "(date not picked)";
      finalConfirm.classList.remove("hidden");
      finalConfirm.innerHTML = `
        <strong>All set!</strong>
        <div style="margin-top:8px">Your first date: <em>${d}</em><br>Type: <em>${type}</em></div>
        <div style="margin-top:10px;color:var(--pink)">Thank you, Phylister — I can't wait! ❤️</div>
      `;

      // Send EmailJS
      emailjs.send("YOUR_SERVICE_ID","template_luk145d",{
        name: "Phylister Khasiva",
        response: "Yes",
        date: d,
        date_type: type
      }).then(()=> console.log("Email sent successfully!"))
        .catch(err=>console.error("EmailJS error:", err));

      burstHearts();
    });
  });

  /* --- Heart effects --- */
  function burstHearts(){
    const count = 12;
    for(let i=0;i<count;i++){
      const el = document.createElement("div");
      el.className = "tmp-heart";
      el.style.position="fixed";
      el.style.left=(50 + (Math.random()*40-20))+"%";
      el.style.top=(40 + (Math.random()*20-10))+"%";
      el.style.fontSize=(12 + Math.random()*18)+"px";
      el.style.opacity = 1;
      el.style.pointerEvents="none";
      el.style.zIndex=9999;
      el.textContent="💖";
      document.body.appendChild(el);
      const dur = 1400 + Math.random()*800;
      el.animate([{transform:`translateY(0) scale(1)`, opacity:1},{transform:`translateY(-120px) scale(1.6)`, opacity:0}],
        {duration:dur,easing:"cubic-bezier(.2,.9,.2,1)"});
      setTimeout(()=>el.remove(), dur+50);
    }
  }

  function startFallingHearts(){
    setInterval(()=>{
      const heart = document.createElement("div");
      heart.className="falling-heart";
      heart.textContent="💖";
      heart.style.left=Math.random()*100+"%";
      heart.style.fontSize=(12+Math.random()*18)+"px";
      heart.style.animationDuration=(4+Math.random()*4)+"s";
      document.body.appendChild(heart);
      setTimeout(()=>heart.remove(),8000);
    },300);
  }

  input.focus();

  try { bgMusic.volume=0.7; bgMusic.play().catch(()=>{}); } catch(e){}
});
