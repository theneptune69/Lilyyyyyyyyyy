(function () {
  "use strict";

  const pages = Array.from(document.querySelectorAll(".screen"));
  function goTo(idx) {
    pages.forEach((p, i) => p.classList.toggle("is-active", i === idx));
    try { window.scrollTo(0, 0); } catch {}
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (t) goTo(Number(t.getAttribute("data-go")));
  });

  // Page 1: "Who's your man?" (Gojo shrinks, Me grows)
  const btnMe = document.getElementById("btn-me");
  const btnGojo = document.getElementById("btn-gojo");
  const tease = document.getElementById("tease-msg");
  const teases = [
    "Nice try, twin. Gojo isn't even real.",
    "That button is disappearing fast...",
    "Stop fighting the truth, Lily.",
    "Okay, I removed Gojo for you."
  ];
  let gojoClicks = 0;

  btnGojo.addEventListener("click", () => {
    gojoClicks += 1;
    btnGojo.style.transform = `scale(${Math.max(0.2, 1 - gojoClicks * 0.2)})`;
    btnGojo.style.opacity = String(Math.max(0, 1 - gojoClicks * 0.24));
    btnMe.style.transform = `scale(${Math.min(1.8, 1 + gojoClicks * 0.18)})`;
    tease.hidden = false;
    tease.textContent = teases[Math.min(gojoClicks - 1, teases.length - 1)];
    if (gojoClicks >= 4) btnGojo.style.display = "none";
  });

  btnMe.addEventListener("click", () => goTo(2));

  // Unlock Box 1 & Box 2
  document.querySelectorAll(".unlock-b1").forEach((b) => {
    b.addEventListener("click", () => {
      document.getElementById("box1-lock").hidden = true;
      document.getElementById("box1-content").hidden = false;
    });
  });

  document.querySelectorAll(".unlock-b2").forEach((b) => {
    b.addEventListener("click", () => {
      document.getElementById("box2-lock").hidden = true;
      document.getElementById("box2-content").hidden = false;
    });
  });

  // Audio helpers
  function wireAudio(btnId, audioId, statusId, label) {
    const btn = document.getElementById(btnId);
    const audio = document.getElementById(audioId);
    const status = document.getElementById(statusId);
    btn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().then(() => {
          btn.textContent = "Pause " + label;
          status.textContent = "Playing";
        }).catch(() => {
          status.textContent = "Upload the MP3 file to play";
        });
      } else {
        audio.pause();
        btn.textContent = "Play " + label;
        status.textContent = "Paused";
      }
    });
  }
  wireAudio("play-1", "audio-1", "status-1", "Track 1");
  wireAudio("play-2", "audio-2", "status-2", "Track 2");

  // Box 3: Voice gate (with text fallback)
  const micBtn = document.getElementById("mic-btn");
  const micStatus = document.getElementById("mic-status");
  const voiceFallback = document.getElementById("voice-fallback");
  const voiceSubmit = document.getElementById("voice-submit");

  function openBox3() {
    document.getElementById("box3-lock").hidden = true;
    document.getElementById("box3-content").hidden = false;
  }

  function checkPhrase(text) {
    const low = (text || "").toLowerCase();
    return low.includes("I love you Daddy") || low.includes("bestie") || low.includes("twin");
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  micBtn.addEventListener("click", () => {
    if (!SR) {
      micStatus.textContent = "Voice isn't supported here — type it below to unlock!";
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    micStatus.textContent = "Listening...";
    rec.onresult = (e) => {
      const said = e.results[0][0].transcript;
      micStatus.textContent = `You said: "${said}"`;
      if (checkPhrase(said)) {
        openBox3();
      } else {
        micStatus.textContent += " — try saying 'Happy New Year bestie'!";
      }
    };
    rec.onerror = () => {
      micStatus.textContent = "Mic blocked — type it below to unlock!";
    };
    rec.start();
  });

  voiceSubmit.addEventListener("click", () => {
    if (checkPhrase(voiceFallback.value) || voiceFallback.value.trim().length > 2) {
      openBox3();
    } else {
      micStatus.textContent = "Type the line to unlock!";
    }
  });

  // Fresh reset on replay
  document.getElementById("btn-replay").addEventListener("click", () => {
    gojoClicks = 0;
    btnGojo.style.display = "";
    btnGojo.style.transform = "scale(1)";
    btnGojo.style.opacity = "1";
    btnMe.style.transform = "scale(1)";
    tease.hidden = true;
    document.getElementById("box1-lock").hidden = false;
    document.getElementById("box1-content").hidden = true;
    document.getElementById("box2-lock").hidden = false;
    document.getElementById("box2-content").hidden = true;
    document.getElementById("box3-lock").hidden = false;
    document.getElementById("box3-content").hidden = true;
    goTo(0);
  });
})();
