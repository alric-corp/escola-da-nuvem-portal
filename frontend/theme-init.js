// Carregado antes da folha de estilos, inclusive no index de uma release.
(() => {
  const sessionKey = "avanca.session";
  const prefix = "avanca.appearance.";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const choices = ["system", "light", "dark"];
  const memory = new Map();
  const normalize = (value) => choices.includes(value) ? value : "system";
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch { /* A escolha continua válida na aba. */ }
  }
  function currentSession() {
    try { return JSON.parse(read(sessionKey)); } catch { return null; }
  }
  const accountKey = (email) => `account.${encodeURIComponent(email.trim().toLowerCase())}`;
  const query = new URLSearchParams(location.search);
  const freshLogin = query.has("code") || query.has("error") ||
    (query.has("demo") && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
  const initial = currentSession();
  let scope = freshLogin ? null : initial?.accessToken
    ? typeof initial.appearanceOwner === "string" && initial.appearanceOwner ? accountKey(initial.appearanceOwner) : null
    : "guest";
  let preference = normalize(scope && read(prefix + scope));

  function apply() {
    const theme = preference === "system" ? (system.matches ? "dark" : "light") : preference;
    document.documentElement.dataset.theme = theme;
    const control = document.getElementById("appearance");
    if (control) control.value = preference;
  }

  window.portalAppearance = {
    get preference() { return preference; },
    account(email, demo = false, checkedSession = null) {
      const next = email ? (demo ? "demo." : "") + accountKey(email) : "guest";
      if (next === scope) return;
      scope = next;
      preference = normalize(memory.get(scope) ?? read(prefix + scope));
      if (email && !demo) {
        const session = currentSession();
        const sameSession = checkedSession && session && (session.accessToken === checkedSession.accessToken ||
          (checkedSession.refreshToken && session.refreshToken === checkedSession.refreshToken));
        if (sameSession && session.appearanceOwner !== email)
          write(sessionKey, JSON.stringify({ ...session, appearanceOwner: email }));
      }
      apply();
    },
  };
  system.addEventListener("change", () => { if (preference === "system") apply(); });
  document.addEventListener("change", (event) => {
    if (event.target.id !== "appearance") return;
    preference = normalize(event.target.value);
    if (scope) {
      memory.set(scope, preference);
      write(prefix + scope, preference);
    }
    apply();
  });
  apply();
})();
