/* Foot Max + : fonctions natives de l'appli iPhone (Capacitor).
   - Alertes de ton club favori : rappel avant le match et coup d'envoi (même appli fermée),
     buts et fin de match quand l'appli est ouverte ou revient à l'écran.
   - Vibrations dans les jeux.
   Les scores viennent du fichier fd.json mis à jour par le robot football-data.org. */
(function () {
  const C = window.capacitorExports;
  if (!C || !C.Capacitor || !C.Capacitor.isNativePlatform()) return;
  const LN = C.registerPlugin("LocalNotifications");
  const Hap = C.registerPlugin("Haptics");
  const App = C.registerPlugin("App");
  const FMX = window.FMX || {};
  const $ = (s) => document.querySelector(s);
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Vibrations dans les jeux ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#v-jeux button, #v-jeux .chip, #v-jeux [data-a]");
    if (b) Hap.impact({ style: "LIGHT" }).catch(() => {});
  }, true);

  /* ---------- Alertes du club favori ---------- */
  const on = () => get("fmalert") == "1";
  const favCode = () => (FMX.fav ? FMX.fav() : get("fmfav"));
  const favName = () => { const c = favCode() && FMX.CL ? FMX.CL(favCode()) : null; return c ? c[1] : null; };
  const isFav = (t, name) => FMX.fdName ? FMX.fdName(t, [name]) == name : false;
  const nom = (t) => t[1] || t[0];

  async function permission(ask) {
    try {
      let p = await LN.checkPermissions();
      if (p.display != "granted" && ask) p = await LN.requestPermissions();
      return p.display == "granted";
    } catch (e) { return false; }
  }

  let FD = null;
  async function loadFd() {
    if (!FMX.FDU) return null;
    try {
      const r = await fetch(FMX.FDU + "?t=" + Date.now(), { cache: "no-store" });
      if (r.ok) { const d = await r.json(); if (d && Array.isArray(d.m)) FD = d; }
    } catch (e) {}
    return FD;
  }

  // Matchs du club favori : d'abord football-data (heures exactes), sinon le calendrier de la page.
  function favMatches() {
    const name = favName(), out = [];
    if (!name) return out;
    if (FD) for (const x of FD.m) {
      if (isFav(x[3], name) || isFav(x[4], name)) out.push({ id: x[1] + nom(x[3]), t: Date.parse(x[1]), st: x[2], h: nom(x[3]), a: nom(x[4]), sh: x[5], sa: x[6] });
    }
    if (!out.some((m) => m.t > Date.now()) && FMX.nextFor) {
      const n = FMX.nextFor(favCode());
      const c = (k) => (FMX.CL && FMX.CL(k) ? FMX.CL(k)[1] : k);
      if (n && n.exact) out.push({ id: n.t + n.h, t: n.t, st: "TIMED", h: c(n.h), a: c(n.a) });
    }
    return out;
  }

  const idOf = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h) % 2000000000; };

  // Rappels programmés dans l'iPhone : ils sonnent même si l'appli est fermée.
  async function planifier() {
    try {
      const p = await LN.getPending();
      const old = (p.notifications || []).filter((n) => n.extra && n.extra.fm == "plan");
      if (old.length) await LN.cancel({ notifications: old.map((n) => ({ id: n.id })) });
    } catch (e) {}
    if (!on() || !(await permission(false))) return 0;
    const now = Date.now(), list = [];
    for (const m of favMatches()) {
      if (!(m.t > now)) continue;
      const titre = `${m.h} - ${m.a}`;
      if (m.t - 15 * 6e4 > now) list.push({ id: idOf("r" + m.id), title: "⏰ Dans 15 minutes", body: `${titre} : prépare-toi !`, schedule: { at: new Date(m.t - 15 * 6e4) }, extra: { fm: "plan" } });
      list.push({ id: idOf("k" + m.id), title: "⚽ Coup d'envoi !", body: `${titre} commence maintenant.`, schedule: { at: new Date(m.t) }, extra: { fm: "plan" } });
    }
    if (list.length) { try { await LN.schedule({ notifications: list.slice(0, 40) }); } catch (e) {} }
    return list.length;
  }

  // Buts et fin de match : compare avec les derniers scores vus.
  async function verifierScores() {
    if (!on()) return;
    await loadFd();
    const name = favName();
    if (!FD || !name) return;
    let vu = {};
    try { vu = JSON.parse(get("fmvu") || "{}"); } catch (e) {}
    const nv = {}, notifs = [];
    for (const m of favMatches()) {
      if (!FD.m.length || m.sh === undefined) continue;
      const key = m.id, cur = `${m.st}|${m.sh ?? 0}|${m.sa ?? 0}`;
      nv[key] = cur;
      const prev = vu[key];
      if (!prev || prev == cur) continue;
      const [pst, ph, pa] = prev.split("|");
      const score = `${m.h} ${m.sh ?? 0} - ${m.sa ?? 0} ${m.a}`;
      if ((m.sh ?? 0) + (m.sa ?? 0) > +ph + +pa) notifs.push({ title: "⚽ BUT !", body: score });
      if (m.st == "FINISHED" && pst != "FINISHED") notifs.push({ title: "🏁 Fin du match", body: score });
    }
    set("fmvu", JSON.stringify(nv));
    if (notifs.length && (await permission(false))) {
      try { await LN.schedule({ notifications: notifs.map((n, i) => ({ id: idOf(n.body + n.title + Date.now() + i), ...n, extra: { fm: "live" } })) }); } catch (e) {}
    }
  }

  /* ---------- Carte « Alertes » sur l'accueil ---------- */
  function carte() {
    const box = $("#favbox");
    if (!box) return;
    let el = $("#fmalert");
    if (!el) { el = document.createElement("section"); el.className = "wrap"; el.id = "fmalert"; box.after(el); }
    const n = favName();
    el.innerHTML = `<div class="fbx"><b>🔔 Alertes de ton club</b>` + (!n
      ? `<p>Choisis d'abord ton club favori juste au-dessus pour recevoir les alertes.</p>`
      : `<p>${on() ? `Activées pour <b>${esc(n)}</b> : rappel 15 minutes avant, coup d'envoi, et buts quand l'appli est ouverte.` : `Reçois une alerte avant chaque match de <b>${esc(n)}</b> et à chaque but.`}</p>
         <button id="fmalertBtn" type="button" style="font:inherit;font-weight:800;font-size:17px;background:#ffd400;color:#1a1a1a;border:0;border-radius:12px;padding:12px 18px;min-height:48px;width:100%;margin-top:6px;cursor:pointer">${on() ? "Désactiver les alertes" : "Activer les alertes 🔔"}</button>`) + `</div>`;
    const b = $("#fmalertBtn");
    if (b) b.onclick = async () => {
      Hap.impact({ style: "MEDIUM" }).catch(() => {});
      if (on()) { set("fmalert", null); await planifier(); carte(); return; }
      if (!(await permission(true))) {
        el.querySelector("p").textContent = "Les notifications sont bloquées. Va dans Réglages › Foot Max + › Notifications pour les autoriser.";
        return;
      }
      set("fmalert", "1");
      await loadFd(); await verifierScores();
      const k = await planifier();
      carte();
      if (!k) el.querySelector("p").insertAdjacentHTML("beforeend", "<br><small>Pas encore d'heure de match connue : les rappels arriveront dès que le calendrier sera mis à jour.</small>");
    };
  }

  // Le club favori peut changer : on refait la carte et les rappels.
  new MutationObserver(() => { const k = favCode(); if (k != carte.k) { carte.k = k; carte(); planifier(); } })
    .observe($("#favbox") || document.body, { childList: true });
  carte.k = favCode();
  carte();

  async function maj() { await verifierScores(); await planifier(); }
  maj();
  let tick = setInterval(maj, 120000);
  App.addListener("appStateChange", (s) => {
    clearInterval(tick);
    if (s.isActive) { maj(); tick = setInterval(maj, 120000); }
  });
})();
