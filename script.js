(function(){
  const topicByKey = Object.fromEntries(TOPICS.map(t => [t.key, t]));
  let activeTopic = "all";
  let searchTerm = "";

  // Assign a running number per topic
  const counters = {};
  QUESTIONS.forEach(q => {
    counters[q.topic] = (counters[q.topic] || 0) + 1;
    q._num = counters[q.topic];
  });

  function renderStats(){
    const stats = document.getElementById("stats");
    const totalChip = document.createElement("span");
    totalChip.className = "stat-chip";
    totalChip.innerHTML = `<span class="dot" style="background:${'#1B2733'}"></span>${QUESTIONS.length} preguntas`;
    stats.appendChild(totalChip);
    TOPICS.forEach(t => {
      const n = QUESTIONS.filter(q => q.topic === t.key).length;
      const chip = document.createElement("span");
      chip.className = "stat-chip";
      chip.innerHTML = `<span class="dot" style="background:${t.color}"></span>${t.label} · ${n}`;
      stats.appendChild(chip);
    });
  }

  function renderTabs(){
    const tabs = document.getElementById("tabs");
    tabs.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.className = "tab-btn active";
    allBtn.textContent = "Todos los temas";
    allBtn.dataset.key = "all";
    tabs.appendChild(allBtn);
    TOPICS.forEach(t => {
      const btn = document.createElement("button");
      btn.className = "tab-btn";
      btn.textContent = t.label;
      btn.dataset.key = t.key;
      tabs.appendChild(btn);
    });
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if(!btn) return;
      activeTopic = btn.dataset.key;
      [...tabs.children].forEach(b => b.classList.toggle("active", b === btn));
      renderDeck();
    });
  }

  function matchesSearch(q, term){
    if(!term) return true;
    const hay = (q.q + " " + q.a + " " + (q.options ? q.options.join(" ") : "")).toLowerCase();
    return hay.includes(term);
  }

  function renderDeck(){
    const deck = document.getElementById("deck");
    deck.innerHTML = "";
    const term = searchTerm.trim().toLowerCase();

    const topicsToShow = activeTopic === "all" ? TOPICS : TOPICS.filter(t => t.key === activeTopic);
    let anyRendered = false;

    topicsToShow.forEach(t => {
      const items = QUESTIONS.filter(q => q.topic === t.key && matchesSearch(q, term));
      if(items.length === 0) return;
      anyRendered = true;

      const heading = document.createElement("h2");
      heading.className = "topic-heading";
      heading.style.color = t.color;
      heading.textContent = t.label;
      deck.appendChild(heading);

      items.forEach(q => {
        const card = document.createElement("article");
        card.className = "card";
        card.style.setProperty("--tab-color", t.color);

        const btn = document.createElement("button");
        btn.className = "card-q";
        btn.innerHTML = `
          <span class="q-num">${t.key.slice(0,3).toUpperCase()}-${String(q._num).padStart(2,"0")}</span>
          <span class="q-text">${q.q}</span>
          <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 6l6 6-6 6"/>
          </svg>`;

        const ansWrap = document.createElement("div");
        ansWrap.className = "card-a";
        let optsHtml = "";
        if(q.options){
          optsHtml = "<ul class='opt-list'>" + q.options.map(o => `<li>${o}</li>`).join("") + "</ul>";
        }
        ansWrap.innerHTML = `<div class="card-a-inner">${optsHtml}<span class="ans-label">Respuesta correcta</span>${q.a}</div>`;

        btn.addEventListener("click", () => {
          card.classList.toggle("open");
        });

        card.appendChild(btn);
        card.appendChild(ansWrap);
        deck.appendChild(card);
      });
    });

    if(!anyRendered){
      deck.innerHTML = `<div class="empty-state">Sin resultados para «${searchTerm}». Probá con otra palabra clave.</div>`;
    }
  }

  document.getElementById("search").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderDeck();
  });

  renderStats();
  renderTabs();
  renderDeck();
})();
