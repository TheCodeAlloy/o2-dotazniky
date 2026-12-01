/*
 * Vykreslí dotazník z definice window.DOTAZNIK a odešle odpovědi
 * do Google tabulky přes webovou aplikaci Apps Script (config.js).
 *
 * Typy otázek:
 *   jedna  – jedna možnost (přepínače)
 *   vice   – více možností (zaškrtávací pole), volitelně `jine: true`
 *   skala  – škála 1–5 s popisky na krajích
 *   matice – několik položek hodnocených na stejné škále
 *   text   – volná odpověď
 *   email  – nepovinný e-mail se souhlasem se zpracováním
 *   cislo  – celé číslo
 *   pocty  – počet odpovědí u každé možnosti (třídní záznam učitele)
 * Volitelně `zobrazit: { id, hodnoty: [...] }` – otázka se ukáže jen při dané odpovědi.
 */
(function () {
  'use strict';

  var D = window.DOTAZNIK;
  var C = window.DOTAZNIK_CONFIG || {};
  var koren = document.getElementById('dotaznik');
  if (!D || !koren) return;

  var JINE = 'Jiné';

  function el(tag, attrs, deti) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') e.textContent = attrs[k];
        else if (k === 'className') e.className = attrs[k];
        else e.setAttribute(k, attrs[k]);
      });
    }
    (deti || []).forEach(function (d) { if (d) e.appendChild(d); });
    return e;
  }

  function volbaText(v) { return typeof v === 'string' ? v : v.t; }

  function volba(typ, jmeno, v, idx) {
    var id = jmeno + '_' + idx;
    var input = el('input', { type: typ, name: jmeno, id: id, value: volbaText(v) });
    var deti = [input];
    if (v.ikona) deti.push(el('span', { className: 'ikona', 'aria-hidden': 'true', text: v.ikona }));
    deti.push(el('span', { text: volbaText(v) }));
    return el('label', { className: 'volba', for: id }, deti);
  }

  // Předčítání otázek (pro mladší žáky). Používá hlas prohlížeče v češtině.
  var umiPredcitat = D.predcitat && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function precti(text) {
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'cs-CZ';
      u.rate = 0.9;
      var hlas = window.speechSynthesis.getVoices().filter(function (v) { return /^cs/i.test(v.lang); })[0];
      if (hlas) u.voice = hlas;
      window.speechSynthesis.speak(u);
    } catch (e) { /* předčítání není nutné pro vyplnění */ }
  }

  function hlavicka(q, tag) {
    var nadpis = el(tag || 'legend', { className: 'nadpis' });
    nadpis.appendChild(document.createTextNode(q.otazka));
    if (q.povinna) nadpis.appendChild(el('span', { className: 'povinne', 'aria-hidden': 'true', text: '*' }));
    if (umiPredcitat) {
      var btn = el('button', { type: 'button', className: 'precist', title: 'Přečíst nahlas', 'aria-label': 'Přečíst otázku nahlas', text: '🔊' });
      btn.addEventListener('click', function () {
        var moznosti = (q.volby || []).map(volbaText);
        precti(q.otazka + (moznosti.length ? '. Možnosti: ' + moznosti.join(', ') + '.' : ''));
      });
      nadpis.appendChild(btn);
    }
    return nadpis;
  }

  function vykresli(q, index) {
    var obal = el('fieldset', { className: 'otazka', 'data-id': q.id });
    obal.appendChild(hlavicka(q));
    if (q.napoveda) obal.appendChild(el('p', { className: 'napoveda', text: q.napoveda }));

    if (q.typ === 'jedna' || q.typ === 'vice') {
      var typ = q.typ === 'jedna' ? 'radio' : 'checkbox';
      var volby = el('div', { className: 'volby' + (q.mriz ? ' mriz' : '') + (q.velke ? ' velke' : '') });
      q.volby.forEach(function (v, i) { volby.appendChild(volba(typ, q.id, v, i)); });
      if (q.jine) {
        volby.appendChild(volba(typ, q.id, JINE, 'jine'));
      }
      obal.appendChild(volby);
      if (q.jine) {
        var jine = el('input', { type: 'text', className: 'jine', name: q.id + '__jine', placeholder: 'Upřesněte (nepovinné)', 'aria-label': 'Jiné – upřesnění' });
        obal.appendChild(jine);
      }
    } else if (q.typ === 'skala') {
      var skala = el('div', { className: 'skala' });
      for (var s = 1; s <= 5; s++) skala.appendChild(volba('radio', q.id, String(s), s));
      obal.appendChild(skala);
      if (q.popisky) {
        obal.appendChild(el('div', { className: 'skala-popisky' }, [
          el('span', { text: '1 = ' + q.popisky[0] }), el('span', { text: '5 = ' + q.popisky[1] })
        ]));
      }
    } else if (q.typ === 'matice') {
      var tab = el('table', { className: 'matice' });
      var hr = el('tr', null, [el('th', { scope: 'col', text: '' })]);
      q.stupne.forEach(function (st) { hr.appendChild(el('th', { scope: 'col', text: st })); });
      tab.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      q.polozky.forEach(function (p) {
        var tr = el('tr', { 'data-polozka': p.id }, [el('td', { text: p.t })]);
        q.stupne.forEach(function (st, i) {
          var id = q.id + '_' + p.id + '_' + i;
          tr.appendChild(el('td', null, [el('input', { type: 'radio', name: q.id + '_' + p.id, id: id, value: st, 'aria-label': p.t + ': ' + st })]));
        });
        tb.appendChild(tr);
      });
      tab.appendChild(tb);
      obal.appendChild(tab);
    } else if (q.typ === 'cislo') {
      obal.appendChild(el('input', { type: 'number', className: 'cislo', name: q.id, min: '0', max: '999', inputmode: 'numeric', 'aria-label': q.otazka }));
    } else if (q.typ === 'pocty') {
      var seznam = el('div', { className: 'pocty' });
      q.volby.forEach(function (v, i) {
        var id = q.id + '_' + i;
        var radek = el('label', { className: 'pocet', for: id });
        if (v.ikona) radek.appendChild(el('span', { className: 'ikona', 'aria-hidden': 'true', text: v.ikona }));
        radek.appendChild(el('span', { className: 'popis', text: volbaText(v) }));
        radek.appendChild(el('input', { type: 'number', id: id, name: q.id + '_' + i, min: '0', max: '999', inputmode: 'numeric', placeholder: 'počet' }));
        seznam.appendChild(radek);
      });
      obal.appendChild(seznam);
    } else if (q.typ === 'text') {
      obal.appendChild(el('textarea', { name: q.id, 'aria-label': q.otazka, maxlength: '1500' }));
    } else if (q.typ === 'email') {
      obal.appendChild(el('input', { type: 'email', name: q.id, 'aria-label': q.otazka, autocomplete: 'email', placeholder: 'vas@email.cz' }));
      var souhlasId = q.id + '__souhlas';
      obal.appendChild(el('label', { className: 'souhlas', for: souhlasId }, [
        el('input', { type: 'checkbox', id: souhlasId, name: souhlasId }),
        el('span', { text: q.souhlas })
      ]));
    }

    obal.appendChild(el('p', { className: 'hlaska-chyba', hidden: 'hidden', role: 'alert' }));
    return obal;
  }

  function hodnoty(form, q) {
    if (q.typ === 'vice') {
      var vybrane = Array.prototype.map.call(form.querySelectorAll('input[name="' + q.id + '"]:checked'), function (i) { return i.value; });
      var jine = form.querySelector('input[name="' + q.id + '__jine"]');
      if (jine && jine.value.trim()) {
        var j = vybrane.indexOf(JINE);
        var txt = JINE + ': ' + jine.value.trim();
        if (j >= 0) vybrane[j] = txt; else vybrane.push(txt);
      }
      return vybrane;
    }
    if (q.typ === 'jedna' || q.typ === 'skala') {
      var x = form.querySelector('input[name="' + q.id + '"]:checked');
      var hod = x ? x.value : '';
      var jine2 = form.querySelector('input[name="' + q.id + '__jine"]');
      if (hod === JINE && jine2 && jine2.value.trim()) hod = JINE + ': ' + jine2.value.trim();
      return hod;
    }
    if (q.typ === 'pocty') {
      var pocty = {};
      q.volby.forEach(function (v, i) {
        var p = form.querySelector('input[name="' + q.id + '_' + i + '"]');
        pocty[volbaText(v)] = p ? p.value.trim() : '';
      });
      return pocty;
    }
    if (q.typ === 'matice') {
      var out = {};
      q.polozky.forEach(function (p) {
        var y = form.querySelector('input[name="' + q.id + '_' + p.id + '"]:checked');
        out[p.id] = y ? y.value : '';
      });
      return out;
    }
    var pole = form.querySelector('[name="' + q.id + '"]');
    return pole ? pole.value.trim() : '';
  }

  function jeViditelna(form, q) {
    if (!q.zobrazit) return true;
    var zdroj = D.otazky.filter(function (o) { return o.id === q.zobrazit.id; })[0];
    if (!zdroj || !jeViditelna(form, zdroj)) return false;
    var h = hodnoty(form, zdroj);
    var pole = Array.isArray(h) ? h : [h];
    return q.zobrazit.hodnoty.some(function (v) { return pole.indexOf(v) >= 0; });
  }

  function aktualizujViditelnost(form) {
    D.otazky.forEach(function (q) {
      var blok = form.querySelector('[data-id="' + q.id + '"]');
      if (blok) blok.hidden = !jeViditelna(form, q);
    });
  }

  function zkontroluj(form) {
    var prvniChyba = null;
    D.otazky.forEach(function (q) {
      var blok = form.querySelector('[data-id="' + q.id + '"]');
      var hlaska = blok.querySelector('.hlaska-chyba');
      var chyba = '';
      blok.classList.remove('chyba');
      blok.querySelectorAll('tr.chyba').forEach(function (r) { r.classList.remove('chyba'); });
      if (!blok.hidden) {
        var h = hodnoty(form, q);
        if (q.typ === 'pocty') {
          var vsechny = Object.keys(h).map(function (k) { return h[k]; });
          var vyplnene = vsechny.filter(function (x) { return x !== ''; });
          if (vyplnene.some(function (x) { return !/^\d+$/.test(x); })) chyba = 'Zadávejte jen celá čísla.';
          else if (q.povinna && vyplnene.length === 0) chyba = 'Zapište počty (nulu můžete nechat prázdnou).';
          else if (D.pocetZaku) {
            var celkem = form.querySelector('[name="' + D.pocetZaku + '"]').value;
            var soucet = vyplnene.reduce(function (s, x) { return s + Number(x); }, 0);
            if (celkem && soucet > Number(celkem)) chyba = 'Součet (' + soucet + ') je vyšší než počet přítomných žáků (' + celkem + ').';
          }
        } else if (q.typ === 'cislo' && h !== '' && !/^\d+$/.test(h)) {
          chyba = 'Zadejte celé číslo.';
        } else if (q.povinna) {
          if (q.typ === 'matice') {
            var chybi = q.polozky.filter(function (p) { return !h[p.id]; });
            chybi.forEach(function (p) { blok.querySelector('tr[data-polozka="' + p.id + '"]').classList.add('chyba'); });
            if (chybi.length) chyba = 'Vyplňte prosím všechny řádky.';
          } else if (Array.isArray(h) ? h.length === 0 : !h) {
            chyba = 'Tuto otázku prosím vyplňte.';
          }
        }
        if (!chyba && q.typ === 'vice' && q.max && h.length > q.max) {
          chyba = 'Vyberte nejvýše ' + q.max + ' možnosti.';
        }
        if (!chyba && q.typ === 'email' && h) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(h)) chyba = 'Zkontrolujte prosím e-mailovou adresu.';
          else if (!form.querySelector('input[name="' + q.id + '__souhlas"]').checked) chyba = 'Bez souhlasu e-mail nemůžeme uložit. Zaškrtněte souhlas, nebo pole nechte prázdné.';
        }
      }
      hlaska.hidden = !chyba;
      hlaska.textContent = chyba;
      if (chyba) {
        blok.classList.add('chyba');
        if (!prvniChyba) prvniChyba = blok;
      }
    });
    return prvniChyba;
  }

  function sestavData(form) {
    var odpovedi = [];
    D.otazky.forEach(function (q) {
      var blok = form.querySelector('[data-id="' + q.id + '"]');
      if (blok.hidden) return;
      var h = hodnoty(form, q);
      if (q.typ === 'pocty') {
        Object.keys(h).forEach(function (k) {
          odpovedi.push({ sloupec: q.sloupec + ': ' + k, hodnota: h[k] === '' ? '0' : h[k] });
        });
      } else if (q.typ === 'matice') {
        q.polozky.forEach(function (p) {
          odpovedi.push({ sloupec: q.sloupec + ': ' + p.sloupec, hodnota: h[p.id] });
        });
      } else if (q.typ === 'email') {
        var souhlas = form.querySelector('input[name="' + q.id + '__souhlas"]').checked;
        odpovedi.push({ sloupec: q.sloupec, hodnota: souhlas ? h : '' });
      } else {
        odpovedi.push({ sloupec: q.sloupec, hodnota: h });
      }
    });
    return {
      skupina: D.skupina,
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2),
      web: form.querySelector('input[name="web"]').value,
      odpovedi: odpovedi
    };
  }

  function odesli(data) {
    var url = C.scriptUrl || '';
    if (!/^https:\/\/script\.google\.com\//.test(url)) {
      return Promise.reject(new Error('neni-nastaveno'));
    }
    // text/plain = jednoduchý požadavek bez CORS předletu; odpověď je neprůhledná.
    return fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    });
  }

  function dekujeme() {
    var deti = [
      el('h2', { text: 'Děkujeme!' }),
      el('p', { text: D.podekovani || 'Vaše odpovědi jsme uložili. Pomohou nám připravit vzdělávání, které dává smysl.' })
    ];
    if (D.opakovat) {
      var btn = el('button', { type: 'button', className: 'odeslat sekundarni', text: D.opakovat });
      btn.addEventListener('click', function () { location.reload(); });
      deti.push(btn);
    }
    koren.innerHTML = '';
    koren.appendChild(el('div', { className: 'dekujeme', role: 'status' }, deti));
    window.scrollTo(0, 0);
  }

  // Sestavení stránky
  if (D.mladsi) document.body.classList.add('mladsi');
  // 1. a 2. třída: vše velkými písmeny (jen zobrazení, ukládané hodnoty se nemění).
  if (D.velka) document.body.classList.add('velka');
  var form = el('form', { novalidate: 'novalidate' });
  D.otazky.forEach(function (q, i) { form.appendChild(vykresli(q, i)); });
  form.appendChild(el('div', { className: 'past', 'aria-hidden': 'true' }, [
    el('label', { for: 'web', text: 'Nevyplňujte' }),
    el('input', { type: 'text', name: 'web', id: 'web', tabindex: '-1', autocomplete: 'off' })
  ]));
  var tlacitko = el('button', { type: 'submit', className: 'odeslat', text: 'Odeslat odpovědi' });
  var stav = el('p', { className: 'hlaska-chyba', hidden: 'hidden', role: 'alert' });
  form.appendChild(tlacitko);
  form.appendChild(stav);
  koren.appendChild(form);

  form.addEventListener('change', function (e) {
    aktualizujViditelnost(form);
    // Po opravě odpovědi skryjeme chybovou hlášku u dané otázky.
    var blok = e.target.closest && e.target.closest('fieldset.otazka');
    if (blok && blok.classList.contains('chyba')) {
      blok.classList.remove('chyba');
      var h = blok.querySelector('.hlaska-chyba');
      if (h) h.hidden = true;
      blok.querySelectorAll('tr.chyba').forEach(function (r) { r.classList.remove('chyba'); });
    }
  });
  form.addEventListener('input', function (e) {
    // Psaní do pole „Jiné“ automaticky zaškrtne možnost Jiné.
    if (e.target.name && /__jine$/.test(e.target.name) && e.target.value.trim()) {
      var id = e.target.name.replace(/__jine$/, '');
      var j = form.querySelector('input[name="' + id + '"][value="' + JINE + '"]');
      if (j && !j.checked) { j.checked = true; aktualizujViditelnost(form); }
    }
  });
  aktualizujViditelnost(form);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    stav.hidden = true;
    var chyba = zkontroluj(form);
    if (chyba) {
      chyba.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var data = sestavData(form);
    if (/[?&]test=1/.test(location.search)) {
      console.log('TEST – data k odeslání:', data);
      window.__posledniData = data;
    }
    tlacitko.disabled = true;
    tlacitko.textContent = 'Odesílám…';
    odesli(data).then(dekujeme).catch(function (err) {
      tlacitko.disabled = false;
      tlacitko.textContent = 'Odeslat odpovědi';
      stav.hidden = false;
      stav.textContent = err.message === 'neni-nastaveno'
        ? 'Dotazník zatím není propojený s tabulkou (chybí adresa v config.js).'
        : 'Odeslání se nepovedlo. Zkontrolujte připojení k internetu a zkuste to znovu.';
    });
  });
})();
