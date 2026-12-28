(() => {
  "use strict";

  const screens = {
    welcome: document.getElementById("welcomeScreen"),
    game: document.getElementById("gameScreen"),
    finale: document.getElementById("finaleScreen")
  };

  const ui = {
    start: document.getElementById("startButton"),
    replay: document.getElementById("replayButton"),
    hint: document.getElementById("hintButton"),
    message: document.getElementById("gameMessage"),
    progressText: document.getElementById("progressText"),
    progressFill: document.getElementById("progressFill"),
    panel: document.getElementById("riddlePanel"),
    title: document.getElementById("riddleTitle"),
    text: document.getElementById("riddleText"),
    form: document.getElementById("answerForm"),
    input: document.getElementById("answerInput"),
    status: document.getElementById("riddleStatus"),
    points: Array.from(document.querySelectorAll(".map-point"))
  };

  const spotifyPlayer = document.getElementById("spotifyPlayer");
  const spotifyIframe = spotifyPlayer.querySelector("iframe");
  const spotifyBaseUrl = "https://open.spotify.com/embed/track/00kIWJu9IHiQ6i0qJAU0Z9?utm_source=generator&theme=0&si=687560b80392438c";

  const state = {
    current: 0,
    resolved: new Set(),
    activePanel: false
  };

  // [ACERTIJO] y [RESPUESTA]: cambia el texto y la respuesta de cada estrella aquí.
  const riddles = [
    { question: "¿Qué nombre o nombres se te vienen a la mente cuando dicen tus bendiciones?", answer: "Haru y Brillantina", hint: "Jeje que tramposita ambos son ediondos y autistas." },
    { question: "¿Qué palabra representa al sentimiento que nos une?", answer: "amor", hint: "La respuesta esta en lo que sentimos el uno por el otro." },
    { question: "¿Cual es nuestro mayor deseo?", answer: "casarnos", hint: "Es lo que la accion donde dos personas se unen para siempre." },
    { question: "Poseo la fuerza suficiente para sacudir los cielos de un vendaval, pero mi corazón noble es, soy capaz de enfrentar grandes amenazas con tal de verte sonreir", answer: "Dragonite", hint: "Le encantan los abrazos: ¿Cual es ese pokemon?." },
    { question: "¿Qué es lo que siempre se te quita cuando estamos juntos?", answer: "Labial", hint: "Es lo que usas para tentarme a besarte." },
    { question: "Bajo el manto de la noche, mis anillos brillan con un poder misterioso. Mi elemento sera el siniestro pero siempre protegere fielmente y leal sere a la persona que mas amo: ¿quién soy?", answer: "Umbreon", hint: "Bajo la luz de la luna y un fuerte vinculo con su entrenador Eevee evolucionara." },
    { question: "Bajo la luz del sol, percibo tus emociones y lo que sientes por el poder psiquico. Con elegancia y sutileza siempre estaré presente siendote tan leal y fiel: ¿quién soy?", answer: "Espeon", hint: "Nuestro vinculo me hara evolucionar y gracias a la luz del sol sere mas que un Eevee." },
    { question: "Ya resolviste las siete estrellas. ¿Qué personaje de sanrio representa a la persona que siempre espera para abrazarte?", answer: "cinnamoroll", hint: "Es un personaje dulce, blanco y celeste que representa al amor que te espera." }
  ];

  function showScreen(name) {
    Object.values(screens).forEach(screen => screen.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function normalize(value) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function resetGame() {
    state.current = 0;
    state.resolved.clear();
    state.activePanel = false;
    ui.panel.classList.remove("open");
    ui.status.textContent = "";
    ui.input.value = "";
    ui.progressText.textContent = `0 de ${riddles.length} resueltas`;
    ui.progressFill.style.width = "0%";
    ui.message.textContent = "Comienza con la primer estrellita, princesa. Las demás esperan su turno.";
    spotifyPlayer.classList.remove("visible");
    spotifyPlayer.setAttribute("aria-hidden", "true");

    ui.points.forEach((point, index) => {
      point.classList.remove("checked", "current", "locked");
      point.classList.toggle("current", index === 0);
      point.classList.toggle("locked", index !== 0);
      point.setAttribute("aria-current", index === 0 ? "step" : "false");
      point.setAttribute("aria-disabled", index === 0 ? "false" : "true");
    });
  }

  function openRiddle(index) {
    if (index !== state.current) {
      if (index < state.current) {
        ui.message.textContent = "Pero wawi ya hiciste esta estrellita. Haz la que sigue.";
      } else {
        ui.message.textContent = `Amuuuur primero resuelve la que te toca >:c ${state.current + 1}.`;
      }
      return;
    }

    state.activePanel = true;
    const riddle = riddles[index];
    ui.title.textContent = `Estrella ${index + 1}`;
    ui.text.textContent = riddle.question;
    ui.status.textContent = "";
    ui.input.value = "";
    ui.panel.classList.add("open");
    ui.message.textContent = "Resuelve el acertijo para encender la estrella.";

    if (index === riddles.length - 1) {
      spotifyIframe.src = `${spotifyBaseUrl}&autoplay=1`;
      spotifyPlayer.classList.add("visible");
      spotifyPlayer.setAttribute("aria-hidden", "false");
    }

    requestAnimationFrame(() => ui.input.focus());
  }

  function resolveCurrent() {
    const point = ui.points[state.current];
    point.classList.add("checked");
    point.classList.remove("current");
    state.resolved.add(state.current);
    ui.progressText.textContent = `${state.resolved.size} de ${riddles.length} resueltas`;
    ui.progressFill.style.width = `${(state.resolved.size / riddles.length) * 100}%`;
    ui.panel.classList.remove("open");
    state.activePanel = false;

    if (state.resolved.size === riddles.length) {
      ui.message.textContent = "¡Aquí ta tu pollitoooo! >:3";
      ui.points.forEach(item => item.setAttribute("aria-disabled", "true"));
      launchConfetti();
      window.setTimeout(() => {
        showScreen("finale");
      }, 850);
      return;
    }

    state.current += 1;
    const nextPoint = ui.points[state.current];
    nextPoint.classList.remove("locked");
    nextPoint.classList.add("current");
    nextPoint.setAttribute("aria-current", "step");
    nextPoint.setAttribute("aria-disabled", "false");
    ui.message.textContent = `¡Correcto! Ahora sigue la estrella ${state.current + 1}.`;
  }

  function submitAnswer(event) {
    event.preventDefault();
    if (!state.activePanel) return;

    const riddle = riddles[state.current];
    const answer = normalize(ui.input.value);
    if (!answer) {
      ui.status.textContent = "Escribe una respuesta antes de continuar.";
      return;
    }

    if (answer === normalize(riddle.answer)) {
      ui.status.textContent = "¡OHHH BEBE TE AMOOO!";
      resolveCurrent();
    } else {
      ui.status.textContent = "Me hiciste kakapooo esa no era wawi :'v. Usa la pistesita pisteriosa ♡.";
      ui.input.select();
    }
  }

  ui.start.addEventListener("click", () => {
    resetGame();
    showScreen("game");
  });

  ui.replay.addEventListener("click", () => {
    resetGame();
    showScreen("game");
  });

  ui.hint.addEventListener("click", () => {
    const riddle = riddles[state.current];
    ui.message.textContent = riddle.hint;
  });

  document.getElementById("skyMap").addEventListener("click", event => {
    const point = event.target.closest(".map-point");
    if (!point) return;
    openRiddle(Number(point.dataset.point));
  });

  ui.form.addEventListener("submit", submitAnswer);

  function launchConfetti() {
    const canvas = document.getElementById("confetti");
    const ctx = canvas.getContext("2d");
    if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#ffffff", "#ffd978", "#ffc0d9", "#cac7ff", "#d8efff"];
    const pieces = Array.from({ length: 150 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * .35,
      vx: (Math.random() - .5) * 3,
      vy: 2 + Math.random() * 4,
      size: 3 + Math.random() * 7,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - .5) * .18,
      color: colors[Math.floor(Math.random() * colors.length)],
      circle: Math.random() > .72
    }));

    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach(piece => {
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.vy += .015;
        piece.rotation += piece.spin;
        ctx.save();
        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.rotation);
        ctx.fillStyle = piece.color;
        if (piece.circle) {
          ctx.beginPath();
          ctx.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        }
        ctx.restore();
      });
      frame += 1;
      if (frame < 260) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    requestAnimationFrame(draw);
  }

  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const canvas = document.getElementById("confetti");
      canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
      canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
      resizeFrame = 0;
    });
  });
})();
