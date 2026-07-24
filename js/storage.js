(function () {
  const STORAGE_KEY = 'king-finance-camp-docs-v1';
  const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbynoq27-4mykEj45hkz_50WgIAPPyyj_3RlhX2by1hMJ306SEPpOfP4PRGPFZwMm3Mb/exec';
  const REMOTE_SAVE_DELAY = 700;

  let remoteSaveTimer = null;
  let pendingRemotePayload = '';

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.warn('저장된 데이터를 읽지 못했습니다.', error);
      return null;
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      queueRemoteSave(data);
      return true;
    } catch (error) {
      console.warn('저장하지 못했습니다.', error);
      return false;
    }
  }

  function saveLocal(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.warn('로컬 저장소에 저장하지 못했습니다.', error);
      return false;
    }
  }

  function hasLocal() {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  }

  function isSharedEnabled() {
    return Boolean(SHEET_API_URL);
  }

  function queueRemoteSave(data) {
    if (!isSharedEnabled()) return;
    pendingRemotePayload = JSON.stringify(data);
    clearTimeout(remoteSaveTimer);
    remoteSaveTimer = setTimeout(() => {
      saveRemote(pendingRemotePayload);
    }, REMOTE_SAVE_DELAY);
  }

  async function publishNow(data) {
    if (!isSharedEnabled()) return false;
    const payload = JSON.stringify(data);
    try {
      localStorage.setItem(STORAGE_KEY, payload);
    } catch (error) {
      console.warn('로컬 저장소에 저장하지 못했습니다.', error);
    }
    pendingRemotePayload = '';
    clearTimeout(remoteSaveTimer);
    return saveRemote(payload);
  }

  async function saveRemote(payload) {
    if (!isSharedEnabled() || !payload) return false;
    try {
      await fetch(SHEET_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload,
      });
      return true;
    } catch (error) {
      console.warn('공유 저장소에 저장하지 못했습니다.', error);
      return false;
    }
  }

  function syncFromRemote() {
    if (!isSharedEnabled()) return Promise.resolve(null);
    return requestRemote({}).then((payload) => {
      const data = typeof payload.data === 'string' ? JSON.parse(payload.data || 'null') : payload.data;
      return data || null;
    });
  }

  function getRemoteMeta() {
    if (!isSharedEnabled()) return Promise.resolve(null);
    return requestRemote({ meta: '1' });
  }

  function requestRemote(params) {
    const callbackName = `campDocsRemote_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const separator = SHEET_API_URL.includes('?') ? '&' : '?';
    const query = new URLSearchParams({ callback: callbackName, ...params });
    const url = `${SHEET_API_URL}${separator}${query.toString()}`;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const cleanup = () => {
        delete window[callbackName];
        script.remove();
      };
      window[callbackName] = (payload) => {
        cleanup();
        try {
          resolve(payload || null);
        } catch (error) {
          reject(error);
        }
      };
      script.onerror = () => {
        cleanup();
        reject(new Error('공유 저장소를 불러오지 못했습니다.'));
      };
      script.src = url;
      document.head.appendChild(script);
    });
  }

  window.CampStorage = {
    hasLocal,
    getRemoteMeta,
    isSharedEnabled,
    load,
    publishNow,
    save,
    saveLocal,
    syncFromRemote,
  };
})();
