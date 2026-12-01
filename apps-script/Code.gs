/**
 * Příjem odpovědí z dotazníků „Analýza potřeb – O2 Bezpečně v síti 2027“.
 *
 * Skript se vkládá do Google tabulky:
 *   Rozšíření → Apps Script → nahradit obsah tímto kódem → Uložit.
 * Pak jednou spustit funkci `setup` a nasadit jako webovou aplikaci
 * (postup je v README.md).
 *
 * Každá skupina má vlastní list. Sloupce se doplňují automaticky podle
 * otázek, které stránka pošle, takže při změně otázek není nutné skript měnit.
 */

var LISTY = {
  zaci1: 'Žáci 1. třída',
  zaci2: 'Žáci 2. třída',
  zaci3: 'Žáci 3. třída',
  zaci45: 'Žáci 4.–5. třída',
  zaci6: 'Žáci 6. třída',
  zaci79: 'Žáci 7.–9. třída',
  pracovnici: 'Pracovníci školy',
  rodice: 'Rodiče',
  verejnost: 'Veřejnost'
};

// Listy ze starších verzí dotazníků. Funkce setup je smaže, jen pokud jsou prázdné.
var STARE_LISTY = ['Žáci', 'Žáci 4.–9. třída', 'Žáci 1.–3. třída (za třídu)'];

var ZAKLADNI_SLOUPCE = ['Čas odeslání', 'Skupina', 'ID odpovědi'];

/** Spusťte jednou ručně: vytvoří listy a záhlaví. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(LISTY).forEach(function (klic) {
    var list = ss.getSheetByName(LISTY[klic]) || ss.insertSheet(LISTY[klic]);
    if (list.getLastRow() === 0) {
      list.getRange(1, 1, 1, ZAKLADNI_SLOUPCE.length).setValues([ZAKLADNI_SLOUPCE]);
    }
    list.setFrozenRows(1);
    list.getRange(1, 1, 1, list.getMaxColumns()).setFontWeight('bold').setWrap(true);
  });
  ['List 1', 'Sheet1'].concat(STARE_LISTY).forEach(function (nazev) {
    var stary = ss.getSheetByName(nazev);
    if (stary && ss.getSheets().length > 1 && stary.getLastRow() <= 1) {
      ss.deleteSheet(stary);
    }
  });
}

/** Kontrola, že webová aplikace běží (otevřete URL v prohlížeči). */
function doGet() {
  return odpoved({ ok: true, zprava: 'Příjem odpovědí běží.' });
}

function doPost(e) {
  var zamek = LockService.getScriptLock();
  try {
    zamek.waitLock(20000);
    var data = JSON.parse(e.postData.contents);

    // Ochrana proti robotům: skryté pole musí zůstat prázdné.
    if (data.web) {
      return odpoved({ ok: true });
    }

    var nazevListu = LISTY[data.skupina];
    if (!nazevListu || !Array.isArray(data.odpovedi)) {
      return odpoved({ ok: false, chyba: 'Neplatná data.' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var list = ss.getSheetByName(nazevListu);
    if (!list) {
      setup();
      list = ss.getSheetByName(nazevListu);
    }

    var zahlavi = list.getRange(1, 1, 1, Math.max(list.getLastColumn(), 1)).getValues()[0];
    if (zahlavi.join('') === '') {
      zahlavi = ZAKLADNI_SLOUPCE.slice();
      list.getRange(1, 1, 1, zahlavi.length).setValues([zahlavi]);
    }

    var radek = {};
    radek['Čas odeslání'] = new Date();
    radek['Skupina'] = nazevListu;
    radek['ID odpovědi'] = String(data.id || '').slice(0, 40);

    data.odpovedi.forEach(function (o) {
      var sloupec = String(o.sloupec || '').slice(0, 120);
      if (!sloupec) return;
      var hodnota = Array.isArray(o.hodnota) ? o.hodnota.join('; ') : o.hodnota;
      radek[sloupec] = ochrana(String(hodnota == null ? '' : hodnota).slice(0, 2000));
      if (zahlavi.indexOf(sloupec) === -1) {
        zahlavi.push(sloupec);
        list.getRange(1, zahlavi.length).setValue(sloupec).setFontWeight('bold').setWrap(true);
      }
    });

    var hodnoty = zahlavi.map(function (s) {
      return radek.hasOwnProperty(s) ? radek[s] : '';
    });
    list.appendRow(hodnoty);

    return odpoved({ ok: true });
  } catch (chyba) {
    return odpoved({ ok: false, chyba: String(chyba) });
  } finally {
    zamek.releaseLock();
  }
}

/** Zabrání tomu, aby text začínající =, +, - nebo @ fungoval jako vzorec. */
function ochrana(text) {
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function odpoved(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
