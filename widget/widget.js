// Widget de démonstration : gestion d'une petite liste d'éléments.
// Remplace-le par TON widget ; les tests s'appuient sur les libellés
// (Nom, Enregistrer, Modifier X, Supprimer X) et les rôles ARIA.
(function () {
  var counter = 0;

  var CSS = [
    ':host{display:block}',
    '.mw{font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222;border:1px solid #c8d1dc;border-radius:8px;padding:16px;max-width:420px;background:#fff}',
    '.mw h2{margin:0 0 12px;font-size:18px}',
    '.mw label{display:block;margin-bottom:4px;font-weight:bold}',
    '.mw input{width:100%;box-sizing:border-box;padding:8px;border:1px solid #888;border-radius:4px;margin-bottom:8px}',
    '.mw button{background:#1f4e78;color:#fff;border:0;border-radius:4px;padding:8px 12px;cursor:pointer}',
    '.mw button.sec{background:#e8edf3;color:#1f4e78;margin-left:6px;padding:4px 8px}',
    '.mw .msg{color:#1b7a3a;min-height:18px;margin:8px 0 0}',
    '.mw .err{color:#b00020;min-height:18px;margin:4px 0 0}',
    '.mw ul{list-style:none;padding:0;margin:12px 0 0}',
    '.mw li{display:flex;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee}',
    '.mw .name{word-break:break-word;margin-right:8px}'
  ].join('');

  function openStore() {
    try {
      localStorage.setItem('__t', '1');
      localStorage.removeItem('__t');
      return localStorage;
    } catch (e) {
      // Stockage bloqué (ex. iframe tierce sous Safari) : repli en mémoire
      var mem = {};
      return {
        getItem: function (k) { return k in mem ? mem[k] : null; },
        setItem: function (k, v) { mem[k] = v; }
      };
    }
  }

  function el(tag, props, text) {
    var n = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) { n.setAttribute(k, props[k]); });
    if (text !== undefined) n.textContent = text; // textContent : pas d'injection HTML
    return n;
  }

  function mount(target, opts) {
    opts = opts || {};
    var host = typeof target === 'string' ? document.querySelector(target) : target;
    if (!host) { console.error('MonWidget : cible introuvable', target); return; }
    var root = opts.shadow === false ? host : host.attachShadow({ mode: 'open' });
    var store = openStore();
    var key = 'mon-widget-items:' + (opts.key || 'defaut');
    var id = 'mw-nom-' + (++counter);
    var items = [];
    var editingIndex = -1;
    try { items = JSON.parse(store.getItem(key)) || []; } catch (e) { items = []; }

    var style = el('style', null, CSS);
    var section = el('section', { 'class': 'mw' });
    var label = el('label', { 'for': id }, 'Nom');
    var input = el('input', { id: id, type: 'text', autocomplete: 'off' });
    var submit = el('button', { type: 'button' }, 'Enregistrer');
    var msg = el('p', { 'class': 'msg', role: 'status' });
    var err = el('p', { 'class': 'err', role: 'alert' });
    var list = el('ul');
    section.append(el('h2', null, 'Mes éléments'), label, input, submit, msg, err, list);
    root.append(style, section);

    function save() { store.setItem(key, JSON.stringify(items)); }
    function feedback(ok, text) { msg.textContent = ok ? text : ''; err.textContent = ok ? '' : text; }

    function render() {
      list.textContent = '';
      items.forEach(function (name, i) {
        var li = el('li');
        var edit = el('button', { type: 'button', 'class': 'sec', 'aria-label': 'Modifier ' + name }, 'Modifier');
        var del = el('button', { type: 'button', 'class': 'sec', 'aria-label': 'Supprimer ' + name }, 'Supprimer');
        edit.addEventListener('click', function () {
          editingIndex = i; input.value = name; submit.textContent = 'Mettre à jour'; input.focus();
        });
        del.addEventListener('click', function () {
          items.splice(i, 1); save(); render(); feedback(true, 'Supprimé');
          if (editingIndex === i) { editingIndex = -1; input.value = ''; submit.textContent = 'Enregistrer'; }
        });
        var actions = el('span');
        actions.append(edit, del);
        li.append(el('span', { 'class': 'name' }, name), actions);
        list.append(li);
      });
    }

    submit.addEventListener('click', function () {
      var name = input.value.trim();
      if (!name) return feedback(false, 'Le nom est obligatoire');
      if (name.length > 100) return feedback(false, '100 caractères maximum');
      if (editingIndex >= 0) {
        items[editingIndex] = name; editingIndex = -1; submit.textContent = 'Enregistrer';
        feedback(true, 'Mis à jour');
      } else {
        items.push(name); feedback(true, 'Enregistré');
      }
      save(); input.value = ''; render();
    });

    render();
  }

  window.MonWidget = { mount: mount };

  // Intégration par balise <script data-target="#id" data-key="...">
  var s = document.currentScript;
  if (s && s.getAttribute('data-target')) {
    var go = function () { mount(s.getAttribute('data-target'), { shadow: true, key: s.getAttribute('data-key') || 'defaut' }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
