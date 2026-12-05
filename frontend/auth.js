export const sessionKey = "avanca.session";
const flowKey = "avanca.oauth";
const sessionEndKey = "avanca.session-ended";
const sessionWriteLock = "avanca.session-write";
const refreshLock = "avanca.session-refresh";
const refreshMarginMs = 60_000;
const refreshing = new Map();
const b64 = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const changedLogin = "A sessão mudou em outra aba. Atualize o portal para continuar.";

function withLock(name, task) {
  const locks = globalThis.window?.navigator?.locks;
  return locks?.request ? locks.request(name, task) : task();
}

export function parseSession(value) {
  try { return JSON.parse(value); }
  catch { return null; }
}
export function session() {
  try {
    return parseSession(localStorage.getItem(sessionKey));
  } catch {
    return null;
  }
}
// A API valida o JWT. O sub local só evita enviar dados de uma fila sob
// outro token quando a sessão muda em outra aba ou durante a renovação.
export function sessionSubject(auth = session()) {
  try {
    const encoded = auth?.accessToken.split(".")[1].replaceAll("-", "+").replaceAll("_", "/");
    const subject = JSON.parse(atob(encoded)).sub;
    return typeof subject === "string" && subject ? subject : null;
  } catch { return null; }
}
export function sameSession(first, second) {
  if (!first || !second) return first === second;
  if (first.sessionId && second.sessionId) return first.sessionId === second.sessionId;
  // Sessões gravadas antes de sessionId continuam válidas.
  if (first.refreshToken || second.refreshToken) return first.refreshToken === second.refreshToken;
  return first.accessToken === second.accessToken;
}

export async function rememberAppearanceOwner(expected, email) {
  if (!expected || !email) return;
  try {
    await withLock(sessionWriteLock, () => {
      const current = session();
      if (sameSession(expected, current) && current.appearanceOwner !== email)
        localStorage.setItem(sessionKey, JSON.stringify({ ...current, appearanceOwner: email }));
    });
  } catch { /* A aparência continua aplicada nesta aba. */ }
}

export function discardSession(expected) {
  return withLock(sessionWriteLock, () => {
    const current = session();
    if (!current) return true;
    if (!sameSession(expected, current) || expected.accessToken !== current.accessToken ||
        expected.refreshToken !== current.refreshToken) return false;
    endSession();
    return true;
  });
}

async function generation(current) {
  if (!current) return localStorage.getItem(sessionEndKey);
  if (current.sessionId) return current.sessionId;
  // A credencial de renovação identifica a sessão legada durante os refreshes.
  // Só a impressão digital é guardada no fluxo OAuth.
  const credential = new TextEncoder().encode(current.refreshToken || current.accessToken);
  const digest = await crypto.subtle.digest("SHA-256", credential);
  return "legacy:" + b64(new Uint8Array(digest));
}

function endSession() {
  localStorage.removeItem(sessionKey);
  // O marcador permite detectar um logout mesmo quando já não há credenciais armazenadas.
  localStorage.setItem(sessionEndKey, random());
}

export function clearSession() {
  return withLock(sessionWriteLock, () => {
    endSession();
    localStorage.removeItem(flowKey);
    globalThis.sessionStorage?.removeItem(flowKey);
  });
}
export async function login(config) {
  if (!config.authDomain || !config.userPoolClientId)
    throw new Error("O acesso ao portal ainda está sendo preparado.");
  const startedIn = await generation(session());
  const verifier = random(),
    state = random(),
    nonce = random();
  const challenge = b64(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
    ),
  );
  const params = new URLSearchParams(location.search);
  sessionStorage.setItem(
    flowKey,
    JSON.stringify({ verifier, state, nonce, created: Date.now(), generation: startedIn,
      practicePath: params.get("simulados"), libraryPath: params.get("biblioteca"), journeyPath: params.get("jornada") }),
  );
  const url = new URL("/oauth2/authorize", config.authDomain);
  url.search = new URLSearchParams({
    client_id: config.userPoolClientId,
    response_type: "code",
    lang: "pt-BR",
    redirect_uri: config.redirectUri,
    scope: config.scopes.join(" "),
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  location.assign(url);
}
export async function callback(config) {
  const params = new URLSearchParams(location.search);
  if (!params.has("code") && !params.has("error")) return;
  const tabFlow = globalThis.sessionStorage?.getItem(flowKey);
  const flow = parseSession(tabFlow ?? localStorage.getItem(flowKey));
  history.replaceState({}, "", location.pathname);
  if (
    !flow ||
    flow.state !== params.get("state") ||
    Date.now() - flow.created > 600000
  )
    throw new Error("O login expirou. Entre novamente.");
  if (tabFlow != null) sessionStorage.removeItem(flowKey);
  else localStorage.removeItem(flowKey);
  if (params.has("error"))
    throw new Error("O login não foi concluído. Tente novamente.");
  const startedIn = flow.generation ?? null;
  const beforeExchange = session();
  if (startedIn !== await generation(beforeExchange) || !sameSession(beforeExchange, session()))
    throw new Error(changedLogin);
  const res = await fetch(new URL("/oauth2/token", config.authDomain), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: config.userPoolClientId,
      redirect_uri: config.redirectUri,
      code: params.get("code"),
      code_verifier: flow.verifier,
    }),
  });
  if (!res.ok)
    throw new Error("Não foi possível concluir o login. Tente novamente.");
  const tokens = await res.json();
  const encoded = tokens.id_token
    .split(".")[1]
    .replaceAll("-", "+")
    .replaceAll("_", "/");
  const id = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)),
    ),
  );
  // O ID token só é usado para correlacionar o nonce; a API valida o access token. Não
  // conferir "exp" contra o relógio do computador: com o relógio adiantado (fuso errado é
  // comum), todo login falhava, e o token acabou de chegar do Cognito pela troca com PKCE.
  if (id.nonce !== flow.nonce || id.aud !== config.userPoolClientId)
    throw new Error("Sessão inválida. Entre novamente.");
  await withLock(sessionWriteLock, async () => {
    const current = session();
    if (!sameSession(beforeExchange, current) || startedIn !== await generation(current) ||
        !sameSession(current, session())) throw new Error(changedLogin);
    localStorage.setItem(sessionKey, JSON.stringify({
      sessionId: random(),
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expires: Date.now() + tokens.expires_in * 1000,
    }));
  });
  if (typeof flow.libraryPath === "string") return { libraryPath: flow.libraryPath };
  if (typeof flow.practicePath === "string") return flow.practicePath;
  return typeof flow.journeyPath === "string" ? { journeyPath: flow.journeyPath } : flow.practicePath;
}
const changed = () => new DOMException("Sessão alterada", "AbortError");
const refreshError = () => new Error("Não foi possível renovar a sessão. Tente novamente.");
const needsRefresh = (auth, rejected) => auth.accessToken === rejected?.accessToken ||
  auth.expires <= Date.now() + refreshMarginMs;
const usable = (auth, rejected) => auth.accessToken !== rejected?.accessToken &&
  auth.expires > Date.now() ? auth : null;

async function refresh(config, expected, rejected) {
  // Outra aba pode ter renovado enquanto aguardávamos o lock.
  const current = session();
  if (!current) return null;
  if (!sameSession(expected, current)) throw changed();
  if (!current.refreshToken || !needsRefresh(current, rejected)) return usable(current, rejected);

  let res, tokens;
  try {
    res = await fetch(new URL("/oauth2/token", config.authDomain), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: config.userPoolClientId,
        refresh_token: current.refreshToken }),
      signal: AbortSignal.timeout(15000),
    });
    tokens = await res.json();
  } catch {
    throw refreshError();
  }

  return withLock(sessionWriteLock, () => {
    const latest = session();
    if (!latest) return null;
    if (!sameSession(current, latest)) throw changed();
    if (latest.accessToken !== current.accessToken || latest.refreshToken !== current.refreshToken) {
      const renewed = usable(latest, rejected);
      if (renewed) return renewed;
      throw refreshError();
    }
    if ((res.status === 400 || res.status === 401) && tokens?.error === "invalid_grant") {
      endSession();
      return null;
    }
    const lifetime = Number(tokens?.expires_in);
    if (!res.ok || typeof tokens?.access_token !== "string" || !tokens.access_token ||
        !Number.isFinite(lifetime) || lifetime <= 0) throw refreshError();
    const next = {
      ...latest,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || current.refreshToken,
      expires: Date.now() + lifetime * 1000,
    };
    localStorage.setItem(sessionKey, JSON.stringify(next));
    return next;
  });
}

export async function validSession(config, rejected) {
  const current = session();
  if (!current) return null;
  if (rejected && !sameSession(rejected, current)) throw changed();
  if (!current.refreshToken || !needsRefresh(current, rejected)) return usable(current, rejected);

  const refreshToken = current.refreshToken;
  const inFlight = refreshing.get(refreshToken);
  if (inFlight) {
    const renewed = await inFlight.request;
    if (!rejected || !renewed || inFlight.rejected?.accessToken === rejected.accessToken ||
        renewed.accessToken !== rejected.accessToken) return renewed;
    // Uma renovação que aguardava o lock pode ter retornado o token já recusado por esta chamada.
    return validSession(config, rejected);
  }
  const run = () => refresh(config, current, rejected);
  const pending = withLock(refreshLock, run);
  refreshing.set(refreshToken, { request: pending, rejected });
  try { return await pending; }
  finally { refreshing.delete(refreshToken); }
}

export async function logout(config) {
  await clearSession();
  if (!config.authDomain) {
    location.assign(location.pathname);
    return;
  }
  const url = new URL("/logout", config.authDomain);
  url.search = new URLSearchParams({
    client_id: config.userPoolClientId,
    logout_uri: config.logoutUri,
  });
  location.assign(url);
}
