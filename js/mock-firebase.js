/**
 * Capa local compatible con Firebase compat (auth + firestore + functions).
 * Solo se usa mientras GlowUpSV no tenga un proyecto Firestore propio.
 */
(function (global) {
  const STORAGE_KEY = 'glowupsv-inventory-mock-v2';
  const listeners = [];
  let store = loadStore();

  function clone(v) {
    return v == null ? v : JSON.parse(JSON.stringify(v));
  }

  function seedFromMock() {
    const src = global.GLOWUPSV_MOCK_DATA || {};
    const db = {};
    Object.keys(src).forEach(function (col) {
      db[col] = {};
      const val = src[col];
      if (Array.isArray(val)) {
        val.forEach(function (doc) {
          const id = doc.id || ('id-' + Math.random().toString(36).slice(2, 10));
          const data = clone(doc);
          delete data.id;
          db[col][id] = data;
        });
      } else if (val && typeof val === 'object') {
        Object.keys(val).forEach(function (id) {
          db[col][id] = clone(val[id]);
        });
      }
    });
    return db;
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return seedFromMock();
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (_) {}
  }

  function colMap(name) {
    if (!store[name]) store[name] = {};
    return store[name];
  }

  function isSentinel(v) {
    return v && typeof v === 'object' && v.__fv;
  }

  function applyValue(current, incoming) {
    if (!isSentinel(incoming)) return clone(incoming);
    if (incoming.__fv === 'delete') return undefined;
    if (incoming.__fv === 'increment') return (Number(current) || 0) + Number(incoming.n || 0);
    if (incoming.__fv === 'serverTimestamp') return Date.now();
    if (incoming.__fv === 'arrayUnion') {
      const arr = Array.isArray(current) ? current.slice() : [];
      (incoming.vals || []).forEach(function (item) {
        const key = JSON.stringify(item);
        if (!arr.some(function (x) { return JSON.stringify(x) === key; })) arr.push(clone(item));
      });
      return arr;
    }
    if (incoming.__fv === 'arrayRemove') {
      const arr = Array.isArray(current) ? current.slice() : [];
      const remove = (incoming.vals || []).map(function (x) { return JSON.stringify(x); });
      return arr.filter(function (x) { return remove.indexOf(JSON.stringify(x)) < 0; });
    }
    return clone(incoming);
  }

  function applyPatch(target, patch, merge) {
    const next = merge ? clone(target || {}) : {};
    Object.keys(patch || {}).forEach(function (k) {
      const applied = applyValue(next[k], patch[k]);
      if (applied === undefined) delete next[k];
      else next[k] = applied;
    });
    return next;
  }

  function notify(col) {
    listeners.slice().forEach(function (l) {
      if (!l.col || l.col === col) {
        try { l.fn(); } catch (e) { console.warn('mock snapshot', e); }
      }
    });
  }

  function tsValue(v) {
    if (v && typeof v === 'object' && typeof v.toDate === 'function') return v.toDate().getTime();
    if (typeof v === 'number') return v;
    if (typeof v === 'string' && !isNaN(Date.parse(v))) return Date.parse(v);
    return v;
  }

  function cmp(a, b) {
    const av = tsValue(a), bv = tsValue(b);
    if (av === bv) return 0;
    if (av == null) return -1;
    if (bv == null) return 1;
    return av > bv ? 1 : -1;
  }

  function DocSnap(col, id, data) {
    this.id = id;
    this._col = col;
    this._data = data;
    this.exists = data != null;
    this.ref = new DocRef(col, id);
  }
  DocSnap.prototype.data = function () { return this.exists ? clone(this._data) : undefined; };

  function QuerySnap(docs) {
    this.docs = docs;
    this.size = docs.length;
    this.empty = docs.length === 0;
  }
  QuerySnap.prototype.forEach = function (cb) { this.docs.forEach(cb); };

  function runQuery(col, filters, orders, lim, after) {
    let rows = Object.keys(colMap(col)).map(function (id) {
      return new DocSnap(col, id, colMap(col)[id]);
    });
    filters.forEach(function (f) {
      rows = rows.filter(function (d) {
        const v = d.data() ? d.data()[f.field] : undefined;
        if (f.op === '==') return v === f.value;
        if (f.op === '!=') return v !== f.value;
        if (f.op === '>') return tsValue(v) > tsValue(f.value);
        if (f.op === '>=') return tsValue(v) >= tsValue(f.value);
        if (f.op === '<') return tsValue(v) < tsValue(f.value);
        if (f.op === '<=') return tsValue(v) <= tsValue(f.value);
        if (f.op === 'in') return Array.isArray(f.value) && f.value.indexOf(v) >= 0;
        if (f.op === 'array-contains') return Array.isArray(v) && v.indexOf(f.value) >= 0;
        return true;
      });
    });
    orders.forEach(function (o) {
      rows.sort(function (a, b) {
        const av = a.data() ? a.data()[o.field] : undefined;
        const bv = b.data() ? b.data()[o.field] : undefined;
        const c = cmp(av, bv);
        return o.dir === 'desc' ? -c : c;
      });
    });
    if (after) {
      const idx = rows.findIndex(function (d) { return d.id === after.id; });
      if (idx >= 0) rows = rows.slice(idx + 1);
    }
    if (typeof lim === 'number') rows = rows.slice(0, lim);
    return new QuerySnap(rows);
  }

  function Query(col, filters, orders, lim, after) {
    this._col = col;
    this._filters = filters || [];
    this._orders = orders || [];
    this._limit = lim;
    this._after = after || null;
  }
  Query.prototype.where = function (field, op, value) {
    return new Query(this._col, this._filters.concat([{ field: field, op: op, value: value }]), this._orders, this._limit, this._after);
  };
  Query.prototype.orderBy = function (field, dir) {
    return new Query(this._col, this._filters, this._orders.concat([{ field: field, dir: dir || 'asc' }]), this._limit, this._after);
  };
  Query.prototype.limit = function (n) {
    return new Query(this._col, this._filters, this._orders, n, this._after);
  };
  Query.prototype.startAfter = function (snap) {
    return new Query(this._col, this._filters, this._orders, this._limit, snap);
  };
  Query.prototype.get = function () {
    const self = this;
    return Promise.resolve(runQuery(self._col, self._filters, self._orders, self._limit, self._after));
  };
  Query.prototype.onSnapshot = function (ok, err) {
    const self = this;
    const fire = function () {
      try { ok(runQuery(self._col, self._filters, self._orders, self._limit, self._after)); }
      catch (e) { if (err) err(e); else console.warn(e); }
    };
    const entry = { col: self._col, fn: fire };
    listeners.push(entry);
    setTimeout(fire, 0);
    return function () {
      const i = listeners.indexOf(entry);
      if (i >= 0) listeners.splice(i, 1);
    };
  };

  function DocRef(col, id) {
    this._col = col;
    this.id = id;
  }
  DocRef.prototype.get = function () {
    const data = colMap(this._col)[this.id];
    return Promise.resolve(new DocSnap(this._col, this.id, data == null ? null : data));
  };
  DocRef.prototype.set = function (data, opts) {
    const merge = !!(opts && opts.merge);
    const prev = colMap(this._col)[this.id];
    colMap(this._col)[this.id] = merge ? applyPatch(prev, data, true) : applyPatch(null, data, false);
    persist();
    notify(this._col);
    return Promise.resolve();
  };
  DocRef.prototype.update = function (data) {
    const prev = colMap(this._col)[this.id];
    if (prev == null) return Promise.reject(new Error('No document to update: ' + this._col + '/' + this.id));
    colMap(this._col)[this.id] = applyPatch(prev, data, true);
    persist();
    notify(this._col);
    return Promise.resolve();
  };
  DocRef.prototype.delete = function () {
    delete colMap(this._col)[this.id];
    persist();
    notify(this._col);
    return Promise.resolve();
  };
  DocRef.prototype.onSnapshot = function (ok, err) {
    const self = this;
    return new Query(self._col, [{ field: '__id', op: 'id', value: self.id }], [], null, null).onSnapshot(function () {
      const data = colMap(self._col)[self.id];
      ok(new DocSnap(self._col, self.id, data == null ? null : data));
    }, err);
  };

  // Fix id filter: override runQuery for doc snapshots via collection where won't be used.
  const _runQuery = runQuery;
  runQuery = function (col, filters, orders, lim, after) {
    if (filters.length === 1 && filters[0].op === 'id') {
      const id = filters[0].value;
      const data = colMap(col)[id];
      return new QuerySnap(data == null ? [] : [new DocSnap(col, id, data)]);
    }
    return _runQuery(col, filters, orders, lim, after);
  };

  function CollectionRef(name) {
    Query.call(this, name, [], [], null, null);
    this.id = name;
  }
  CollectionRef.prototype = Object.create(Query.prototype);
  CollectionRef.prototype.constructor = CollectionRef;
  CollectionRef.prototype.doc = function (id) {
    if (!id) id = 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return new DocRef(this.id, id);
  };
  CollectionRef.prototype.add = function (data) {
    const ref = this.doc();
    return ref.set(data).then(function () { return ref; });
  };

  function Batch() { this._ops = []; }
  Batch.prototype.set = function (ref, data, opts) { this._ops.push({ t: 'set', ref: ref, data: data, opts: opts }); return this; };
  Batch.prototype.update = function (ref, data) { this._ops.push({ t: 'update', ref: ref, data: data }); return this; };
  Batch.prototype.delete = function (ref) { this._ops.push({ t: 'delete', ref: ref }); return this; };
  Batch.prototype.commit = function () {
    const cols = {};
    const self = this;
    self._ops.forEach(function (op) {
      cols[op.ref._col] = true;
      if (op.t === 'delete') delete colMap(op.ref._col)[op.ref.id];
      else if (op.t === 'set') {
        const merge = !!(op.opts && op.opts.merge);
        const prev = colMap(op.ref._col)[op.ref.id];
        colMap(op.ref._col)[op.ref.id] = merge ? applyPatch(prev, op.data, true) : applyPatch(null, op.data, false);
      } else if (op.t === 'update') {
        const prev = colMap(op.ref._col)[op.ref.id] || {};
        colMap(op.ref._col)[op.ref.id] = applyPatch(prev, op.data, true);
      }
    });
    persist();
    Object.keys(cols).forEach(notify);
    return Promise.resolve();
  };

  const FieldValue = {
    increment: function (n) { return { __fv: 'increment', n: n }; },
    delete: function () { return { __fv: 'delete' }; },
    serverTimestamp: function () { return { __fv: 'serverTimestamp' }; },
    arrayUnion: function () { return { __fv: 'arrayUnion', vals: Array.prototype.slice.call(arguments) }; },
    arrayRemove: function () { return { __fv: 'arrayRemove', vals: Array.prototype.slice.call(arguments) }; }
  };

  const firestoreFn = function () {
    return {
      collection: function (name) { return new CollectionRef(name); },
      batch: function () { return new Batch(); },
      enablePersistence: function () { return Promise.resolve(); },
      runTransaction: function (fn) {
        const tx = {
          get: function (ref) { return ref.get(); },
          set: function (ref, data, opts) { ref.set(data, opts); return tx; },
          update: function (ref, data) { ref.update(data); return tx; },
          delete: function (ref) { ref.delete(); return tx; }
        };
        return Promise.resolve().then(function () { return fn(tx); });
      }
    };
  };
  firestoreFn.FieldValue = FieldValue;

  const authListeners = [];
  let currentUser = null;
  try {
    const saved = sessionStorage.getItem('glowupsv-mock-user');
    if (saved) currentUser = JSON.parse(saved);
  } catch (_) {}

  function emitAuth() {
    authListeners.slice().forEach(function (cb) { cb(currentUser); });
  }

  const authObj = {
    get currentUser() { return currentUser; },
    signInWithEmailAndPassword: function (email, pass) {
      const cfg = global.GLOWUPSV_CONFIG || {};
      const demoEmail = cfg.DEMO_EMAIL || 'admin@glowupsv.local';
      const demoPass = cfg.DEMO_PASSWORD || 'glowup';
      if (!email || !pass) return Promise.reject(new Error('missing'));
      // En modo mock cualquier correo+clave entra; la cuenta demo está documentada.
      currentUser = {
        email: email,
        uid: 'mock-admin',
        getIdTokenResult: function () { return Promise.resolve({ claims: { admin: true } }); }
      };
      try { sessionStorage.setItem('glowupsv-mock-user', JSON.stringify({ email: email, uid: 'mock-admin' })); } catch (_) {}
      emitAuth();
      return Promise.resolve({ user: currentUser });
    },
    signOut: function () {
      currentUser = null;
      try { sessionStorage.removeItem('glowupsv-mock-user'); } catch (_) {}
      emitAuth();
      return Promise.resolve();
    },
    onAuthStateChanged: function (cb) {
      authListeners.push(cb);
      setTimeout(function () {
        if (currentUser && !currentUser.getIdTokenResult) {
          currentUser.getIdTokenResult = function () { return Promise.resolve({ claims: { admin: true } }); };
        }
        cb(currentUser);
      }, 0);
      return function () {
        const i = authListeners.indexOf(cb);
        if (i >= 0) authListeners.splice(i, 1);
      };
    }
  };

  global.firebase = {
    initializeApp: function () { return {}; },
    firestore: firestoreFn,
    auth: function () { return authObj; },
    functions: function () {
      return {
        httpsCallable: function (name) {
          return function (payload) {
            if (name === 'uploadProductImage') {
              const b64 = payload && payload.imageBase64;
              const url = b64 && String(b64).indexOf('data:') === 0 ? b64 : ('data:image/jpeg;base64,' + (b64 || ''));
              return Promise.resolve({ data: { ok: true, url: url } });
            }
            if (name === 'restaurarCreditosPedido') {
              return Promise.resolve({ data: { ok: true } });
            }
            return Promise.resolve({ data: { ok: true } });
          };
        }
      };
    }
  };
  global.firebase.firestore.FieldValue = FieldValue;
})(window);
