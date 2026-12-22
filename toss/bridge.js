// 앱인토스(토스 앱) 연결: 저장소 · 안드로이드 뒤로가기 · 확대 막기 · 파일 저장
import { Storage, graniteEvent, closeView, saveBase64Data } from '@apps-in-toss/web-framework';

const IN_TOSS = !!window.ReactNativeWebView; // 아니면 브라우저 미리보기예요
const BLOB_KEY = 'rvd_store_v1'; // 소원 전체를 한 덩어리로 저장(시작할 때 한 번만 읽어요)
// 사진처럼 큰 값은 덩어리에 넣지 않고 각자 칸에 따로 저장해요(localStorage에도 넣지 않아요)
const BIG_KEYS = ['wish_custom_photo'];
const isBig = (k) => BIG_KEYS.indexOf(k) >= 0;
const cache = new Map();
let dirty = false;
let timer = 0;
let failures = 0;
let chain = Promise.resolve(true); // 마지막 저장이 됐는지(true/false)

// 토스 밖에서는 SDK가 바로 예외를 던지므로 Promise로 감싸요
const call = (fn) => new Promise((resolve) => resolve(fn()));

function mirror(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (e) { /* 무시 */ }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    Promise.resolve(promise).then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

function flushNow() {
  clearTimeout(timer);
  if (!dirty) return chain;
  dirty = false;
  if (!IN_TOSS) { chain = chain.then(() => true); return chain; } // 브라우저 미리보기: localStorage에만 저장돼요
  const small = {};
  cache.forEach((v, k) => { if (!isBig(k)) small[k] = v; });
  const text = JSON.stringify(small);
  chain = chain
    .then(() => withTimeout(call(() => Storage.setItem(BLOB_KEY, text)), 10000)) // 응답이 없어도 다음 저장이 막히지 않게
    .then(() => { failures = 0; return true; })
    .catch(() => {
      // 실패하면 최대 3번까지, 간격을 늘려 다시 시도하고 그래도 안 되면 알려요(다음에 저장할 때 또 시도해요)
      dirty = true;
      failures += 1;
      clearTimeout(timer);
      if (failures <= 3) timer = setTimeout(flushNow, 1000 * failures);
      else {
        failures = 0;
        if (window.__appSaveFailed) window.__appSaveFailed();
      }
      return false;
    });
  return chain;
}

function scheduleSave() {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(flushNow, 400); // 연속 입력은 모아서 한 번에 저장
}

const store = {
  getItem(key) { return cache.has(key) ? cache.get(key) : null; },
  setItem(key, value) {
    if (isBig(key)) { store.setBig(key, value); return; }
    const v = String(value);
    if (cache.get(key) === v) return;
    cache.set(key, v);
    mirror(key, v);
    scheduleSave();
  },
  removeItem(key) {
    if (!cache.delete(key)) return;
    if (isBig(key)) { call(() => Storage.removeItem(key)).catch(() => {}); return; }
    mirror(key, null);
    scheduleSave();
  },
  key(i) { const k = Array.from(cache.keys())[i]; return k === undefined ? null : k; },
  get length() { return cache.size; },
  flush() { return flushNow(); },
  // 큰 값 저장: 저장이 끝나면 true, 실패하면 false (실패하면 예전 값을 그대로 둬요)
  setBig(key, value) {
    const v = String(value);
    const prev = cache.get(key);
    cache.set(key, v);
    return withTimeout(call(() => Storage.setItem(key, v)), 15000).then(() => true, () => {
      if (prev === undefined) cache.delete(key); else cache.set(key, prev);
      return false;
    });
  },
};

// 토스 저장소에서 한 칸을 읽어요. 느리거나 실패하면 간격을 늘려 세 번까지 시도하고, 끝내 안 되면 오류를 던져요
async function readKey(key) {
  let lastError;
  for (const wait of [0, 500, 1500]) {
    if (wait) await new Promise((r) => { setTimeout(r, wait); });
    try { return await withTimeout(call(() => Storage.getItem(key)), 5000); } catch (e) { lastError = e; }
  }
  throw lastError;
}

// 못 읽었는데 빈 화면으로 시작하면 그 상태가 기존 소원을 덮어써요. 그래서 읽기에 실패하면 false를 돌려주고 앱을 시작하지 않아요
async function hydrate() {
  let raw = null;
  if (IN_TOSS) {
    try { raw = await readKey(BLOB_KEY); } catch (e) { return false; }
    // 사진은 못 읽어도 소원은 시작해요(사진 칸은 사용자가 새로 고르기 전에는 건드리지 않아요)
    for (const k of BIG_KEYS) {
      try {
        const v = await readKey(k);
        if (typeof v === 'string' && v) cache.set(k, v);
      } catch (e) { /* 무시 */ }
    }
  }
  if (typeof raw === 'string' && raw) {
    try {
      const obj = JSON.parse(raw);
      Object.keys(obj).forEach((k) => { if (typeof obj[k] === 'string') cache.set(k, obj[k]); });
      return true;
    } catch (e) { /* 아래로 */ }
  }
  // 첫 실행이거나 토스 밖(브라우저 미리보기): 이 기기의 localStorage에서 가져와요
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !isBig(k) && (/^wish_/.test(k) || /^rvd_/.test(k))) cache.set(k, localStorage.getItem(k));
    }
  } catch (e) { /* 무시 */ }
  if (IN_TOSS && cache.size) scheduleSave();
  return true;
}

function showLoadError() {
  const p = document.createElement('p');
  p.textContent = '소원을 불러오지 못했어요. 닫았다가 다시 열어 주세요. 저금해 둔 소원은 그대로 있어요.';
  p.style.cssText = 'padding:40vh 28px 0;text-align:center;word-break:keep-all';
  document.body.replaceChildren(p);
}

function blockZoom() {
  const stop = (e) => e.preventDefault();
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
}

function setupBack() {
  try {
    graniteEvent.addEventListener('backEvent', {
      onEvent: () => {
        const handled = typeof window.__appBack === 'function' && window.__appBack();
        if (handled) return;
        // 처리할 게 없으면(최초 화면) 저장을 마치고 미니앱을 닫아요. 저장소가 응답하지 않아도 3초 뒤에는 닫혀요
        withTimeout(flushNow(), 3000).catch(() => {}).then(() => closeView()).catch(() => {});
      },
      onError: () => {},
    });
  } catch (e) { /* 토스 밖에서는 무시 */ }
}

window.__aitSaveFile = async (fileName, base64, mimeType) => {
  // 지원하지 않는 토스 앱에서는 saveBase64Data가 오류 없이 끝나서, 저장된 것처럼 보이지 않게 먼저 확인해요
  if (!saveBase64Data.isSupported()) throw new Error('unsupported');
  await saveBase64Data({ data: base64, fileName, mimeType });
};

document.addEventListener('visibilitychange', () => { if (document.hidden) flushNow(); });
window.addEventListener('pagehide', () => { flushNow(); });

(async () => {
  window.__aitStore = store;
  blockZoom();
  setupBack(); // 불러오는 중이거나 실패한 화면에서도 뒤로가기로 닫을 수 있게 먼저 연결해요
  if (!(await hydrate())) { showLoadError(); return; }
  if (typeof window.__appMain === 'function') window.__appMain();
})();
