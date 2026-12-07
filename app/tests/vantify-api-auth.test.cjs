// VantifyApi.java, logowanie POST /auth (przegląd kodu 07/12/2026, pkt 9): awaria Vantify (5xx, 429) = błąd chwilowy „net”, bez blokady hasła;
// 400/401/403/422 nadal blokują zapisane hasło (ochrona przed blokadą konta). CI nie uruchamia testów JUnit – funkcja bladAuth z pliku Java
// jest wykonywana tutaj (ciało bez typów Javy poza nagłówkiem, więc działa jako JS) i login() musi z niej korzystać.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const SRC = fs.readFileSync(path.join(__dirname, '../android/app/src/main/java/com/oest/inspekcje/VantifyApi.java'), 'utf8');

function bladAuth() {
  const m = /static String bladAuth\(int code\) \{([\s\S]*?)\n    \}/.exec(SRC);
  assert.ok(m, 'VantifyApi.bladAuth istnieje');
  return new Function('code', m[1]);
}

test('awaria serwera Vantify przy logowaniu = „net” (bez blokady hasła), nie „logowanie wygasło”', () => {
  const f = bladAuth();
  for (const c of [500, 502, 503, 504, 429]) assert.equal(f(c), 'net', String(c));
});

test('odrzucone hasło (400/401/403/422) nadal blokuje kolejne próby; 2xx = zalogowano; brak odpowiedzi bez zmian', () => {
  const f = bladAuth();
  for (const c of [400, 401, 403, 422]) assert.equal(f(c), 'bad', String(c));
  assert.equal(f(200), null); assert.equal(f(0), 'brak'); assert.equal(f(404), 'login');
});

test('login() używa bladAuth: markBad tylko przy „bad”', () => {
  const login = /private static JSONObject login\(Context c\) \{([\s\S]*?)\n    \}/.exec(SRC)[1];
  assert.match(login, /String blad = bladAuth\(code\);/);
  assert.match(login, /if \("bad"\.equals\(blad\)\) \{ VantifyLogin\.markBad\(c, ver\); return err\("bad"\); \}/);
  assert.equal((login.match(/markBad/g) || []).length, 1);
});
