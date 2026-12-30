/* Reforged AI: small page engine. No libraries, no outside requests. */
(function () {
  'use strict';
  var PAGES = { Main: 'index', Learn: 'learn', Build: 'build', Agents: 'agents', Models: 'models', Secure: 'secure', Bosses: 'bosses', Games: 'games', Watch: 'watch', Services: 'services', About: 'about', MyData: 'your-data', Privacy: 'privacy', Terms: 'terms', Payments: 'payments', Accessibility: 'accessibility', Nist: 'nist', Owasp: 'owasp' };
  var parts = {}, kept = {}, seen = {}, mounted = [], queued = false, root, page;
  function Logic(props) { this.props = props || {}; this.state = {}; }
  Logic.prototype.setState = function (next) {
    Object.assign(this.state, typeof next === 'function' ? next(this.state) : next);
    if (!queued) { queued = true; queueMicrotask(function () { queued = false; draw(); }); }
  };
  function get(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope);
  }
  var HOLE = /\{\{(.+?)\}\}/g, WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
  function fill(text, scope) { return text.indexOf('{{') < 0 ? text : text.replace(HOLE, function (_, p) { var v = get(p, scope); return v == null ? '' : v; }); }
  function link(v) { var m = /^(\w+)\.dc\.html(#.*)?$/.exec(v); return m && PAGES[m[1]] ? '/' + (PAGES[m[1]] === 'index' ? '' : PAGES[m[1]]) + (m[2] || '') : v; }
  function part(name, props, path) {
    var def = parts[name], id = path + '/' + name, box = document.createElement('div');
    var it = kept[id] || (kept[id] = new def.Class(props));
    it.props = props;
    if (!seen[id]) { seen[id] = true; mounted.push(it); }
    var vals = it.renderVals();
    kids(def.tree, vals, id, box);
    return box;
  }
  function kids(from, scope, path, into) {
    var n = 0;
    for (var c = from.firstChild; c; c = c.nextSibling) make(c, scope, path + '.' + (n++), into);
  }
  function make(node, scope, path, into) {
    if (node.nodeType === 3) { into.appendChild(document.createTextNode(fill(node.data, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var list = get(WHOLE.exec(node.getAttribute('list'))[1], scope) || [], as = node.getAttribute('as');
      list.forEach(function (item, i) { var inner = Object.create(scope); inner[as] = item; kids(node, inner, path + ':' + i, into); });
      return;
    }
    if (tag === 'dc-import') {
      var props = {};
      Array.prototype.forEach.call(node.attributes, function (a) { if (a.name === 'name' || a.name.indexOf('hint-') === 0) return; var m = WHOLE.exec(a.value); props[a.name] = m ? get(m[1], scope) : a.value; });
      into.appendChild(part(node.getAttribute('name'), props, path));
      return;
    }
    var el = node.cloneNode(false), on = {}, live = {};
    Array.prototype.slice.call(node.attributes).forEach(function (a) {
      var m = WHOLE.exec(a.value);
      if (a.name.indexOf('on') === 0 && m) {
        el.removeAttribute(a.name);
        var ev = a.name.slice(2);
        if (ev === 'change' && !/^(checkbox|radio)$/.test(node.getAttribute('type') || '') && tag !== 'select') ev = 'input';
        on[ev] = get(m[1], scope);
      } else if (a.name === 'checked' && m) { el.removeAttribute('checked'); live.checked = !!get(m[1], scope); }
      else if (a.name === 'value' && m) { el.removeAttribute('value'); var v = get(m[1], scope); live.value = v == null ? '' : String(v); }
      else if (a.value.indexOf('{{') >= 0 || a.name === 'href') el.setAttribute(a.name, link(fill(a.value, scope)));
    });
    el._on = on; el._live = live;
    kids(node, scope, path, el);
    into.appendChild(el);
  }
  function attrs(el) { var o = {}; Array.prototype.forEach.call(el.attributes, function (a) { o[a.name] = a.value; }); return o; }
  function wire(el, next) {
    var on = next._on || {}, live = next._live || {};
    el._on = on; el._wired = el._wired || {};
    Object.keys(on).forEach(function (ev) {
      if (el._wired[ev]) return;
      el._wired[ev] = true;
      el.addEventListener(ev, function (e) { var f = el._on[ev]; if (typeof f === 'function') f(e); });
    });
    if ('checked' in live && el.checked !== live.checked) el.checked = live.checked;
    if ('value' in live && el.value !== live.value) el.value = live.value;
  }
  function adopt(el) { if (el.nodeType !== 1) return; el._was = attrs(el); wire(el, el); for (var c = el.firstChild; c; c = c.nextSibling) adopt(c); }
  function morph(old, next) {
    var was = old._was || attrs(old), now = attrs(next), k;
    for (k in now) if (was[k] !== now[k]) old.setAttribute(k, now[k]);
    for (k in was) if (!(k in now)) old.removeAttribute(k);
    old._was = now;
    children(old, next);
    wire(old, next);
  }
  function children(old, next) {
    var a = old.firstChild, b = next.firstChild, an, bn;
    while (b) {
      bn = b.nextSibling;
      if (!a) { old.appendChild(b); adopt(b); }
      else {
        an = a.nextSibling;
        if (a.nodeType === b.nodeType && a.nodeName === b.nodeName) { if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; } else morph(a, b); }
        else { old.replaceChild(b, a); adopt(b); }
        a = an;
      }
      b = bn;
    }
    while (a) { an = a.nextSibling; old.removeChild(a); a = an; }
  }
  function draw() {
    var next = part(page, {}, '');
    next.normalize();
    children(root, next);
    var fresh = mounted; mounted = [];
    fresh.forEach(function (it) { if (it.componentDidMount) it.componentDidMount(); });
  }
  /* Forms. Nothing pretends to send: until settings.js is filled in, they say so. */
  var S = window.REFORGED || {};
  window.RF = {
    Logic: Logic,
    part: function (name, html, Class) { var t = document.createElement('template'); t.innerHTML = html; t.content.normalize(); parts[name] = { tree: t.content, Class: Class }; },
    start: function (name) { page = name; root = document.getElementById('app'); draw(); document.documentElement.setAttribute('data-ready', ''); },
    join: function (e) {
      e.preventDefault();
      if (!/^[\w-]+$/.test(S.newsletter || '')) return 'The newsletter opens soon. Nothing was sent.';
      var f = document.createElement('form'), i = document.createElement('input');
      f.method = 'post'; f.target = '_blank'; f.action = 'https://buttondown.com/api/emails/embed-subscribe/' + S.newsletter;
      i.type = 'hidden'; i.name = 'email'; i.value = e.currentTarget.querySelector('input[type=email]').value;
      f.appendChild(i); document.body.appendChild(f); f.submit(); f.remove();
      return 'Almost there. Finish in the tab that opened.';
    },
    write: function (e, subject, done) {
      e.preventDefault();
      var form = e.currentTarget, lines = [], email = form.querySelector('input[type=email]');
      if (form._busy) return 'Sending...';
      Array.prototype.forEach.call(form.elements, function (x) {
        if (!x.labels || !x.labels[0] || x.type === 'submit') return;
        if ((x.type === 'radio' || x.type === 'checkbox') && !x.checked) return;
        var name = x.labels[0].textContent.trim();
        if (x.type === 'radio') lines.push('Request: ' + name); else if (x.type === 'checkbox') lines.push(name); else if (x.value) lines.push(name + ': ' + x.value);
      });
      var message = { subject: subject.slice(0, 200), email: email ? email.value : '', body: lines.join('\n\n') };
      if (message.body.length > 8000) return 'That message is too long. Please shorten it. Nothing was sent.';
      var failed = 'Sorry, that didn’t send. Please try again later, or email ' + (S.email || 'support@reforgedai.net') + '.';
      form._busy = true;
      fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(message), credentials: 'omit' })
        .then(function (r) { if (r.status !== 201) throw new Error(r.status); form.reset(); done('Sent. I will reply by email.'); })
        .catch(function () { done(failed); })
        .then(function () { form._busy = false; });
      return 'Sending...';
    },
    news: function () { var b = [].slice.call(document.querySelectorAll('header button')).filter(function (x) { return x.textContent.trim() === 'Newsletter' && x.offsetParent; })[0]; if (!b) { var m = document.querySelector('header .mb'); if (m) { m.click(); setTimeout(window.RF.news, 60); } return; } window.scrollTo(0, 0); b.click(); }
  };
})();
