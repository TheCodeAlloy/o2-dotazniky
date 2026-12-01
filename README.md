# Dotazníky – analýza potřeb, O2 Bezpečně v síti 2027

Čtyři anonymní dotazníky pro Základní školu zítřka. Odpovědi se ukládají do Google tabulky na sdíleném disku projektu.

| Soubor | Pro koho |
| --- | --- |
| `index.html` | rozcestník pro všechny skupiny |
| `zaci.html` | výběr třídy pro žáky |
| `zaci-1.html` | 1. třída: 7 otázek, velké obrázky, předčítání 🔊 |
| `zaci-2.html` | 2. třída: 9 otázek, obrázky, předčítání 🔊 |
| `zaci-3.html` | 3. třída: 11 otázek, obrázky, předčítání 🔊 |
| `zaci-4-5.html` | 4. a 5. třída: 12 otázek |
| `zaci-6.html` | 6. třída: 15 otázek (sociální sítě, AI do školy) |
| `zaci-7-9.html` | 7.–9. třída: 17 otázek (deepfake, kyberšikana, kontakt s cizími lidmi) |
| `pracovnici.html` | učitelé, vychovatelé, asistenti, vedení a další pracovníci |
| `rodice.html` | rodiče a prarodiče žáků |
| `verejnost.html` | veřejnost, pedagogové jiných škol, senioři |

Společné otázky mají ve všech žákovských dotaznících stejný název sloupce, takže lze výsledky tříd porovnat. Žákovské dotazníky po odeslání nabídnou „Vyplní další žák“, ve třídě tedy stačí jeden počítač na několik dětí. Předčítání používá hlas prohlížeče v češtině; když ho počítač nemá, tlačítko nic neudělá a dotazník funguje dál.

Žákovské stránky se generují skriptem z jedné definice otázek `nastroje/zaci_build.py` (spuštění: `python3 nastroje/zaci_build.py`). Pokud HTML upravíte ručně, skript ho při dalším spuštění přepíše.

Společné soubory: `style.css` (vzhled), `dotaznik.js` (vykreslení a odeslání), `config.js` (adresa pro odesílání). Otázky jsou přímo v každém HTML souboru v bloku `window.DOTAZNIK`.

## 1. Propojení s tabulkou (jednou, asi 5 minut)

1. Otevřete tabulku **Analýza potřeb – odpovědi z dotazníků (O2 Bezpečně v síti 2027)** na sdíleném disku.
2. **Rozšíření → Apps Script.** Smažte obsah souboru `Code.gs` a vložte obsah souboru `apps-script/Code.gs`. Uložte.
3. V horní liště vyberte funkci **setup** a klikněte na **Spustit**. Google si vyžádá oprávnění, potvrďte je účtem, který má přístup k tabulce. V tabulce vznikne 9 listů: 6 pro žáky podle tříd, Pracovníci školy, Rodiče a Veřejnost. Prázdné listy ze starších verzí funkce smaže.
4. **Nasadit → Nové nasazení →** typ **Webová aplikace**.
   - Spustit jako: **Já**
   - Kdo má přístup: **Kdokoli**
5. Zkopírujte **URL webové aplikace** (končí na `/exec`) a vložte ji do `config.js` místo `SEM_VLOZTE_URL_WEBOVE_APLIKACE`.

Kontrola: po otevření URL v prohlížeči se zobrazí `{"ok":true,...}`.

Při úpravě skriptu je potřeba vytvořit novou verzi nasazení (Nasadit → Spravovat nasazení → upravit → Nová verze). URL zůstane stejná.

## 2. Zveřejnění přes GitHub Pages

Repozitář → **Settings → Pages →** Source: *Deploy from a branch*, branch `main`, složka `/ (root)`. Za minutu budou dotazníky na adrese `https://<uzivatel>.github.io/<repozitar>/`.

Odkazy pro jednotlivé skupiny:

- `…/zaci.html` (výběr třídy), případně přímo `…/zaci-1.html` až `…/zaci-7-9.html`
- `…/pracovnici.html`
- `…/rodice.html`
- `…/verejnost.html`

Na web školy stačí dát odkaz na rozcestník nebo přímo na jednotlivé dotazníky.

## Jak to funguje

- Stránka odešle odpovědi jako JSON na webovou aplikaci Apps Script. Ta je zapíše na list podle skupiny.
- Sloupce se doplňují samy podle hodnot `sloupec` u otázek. Když otázku přidáte nebo přejmenujete, v tabulce přibude nový sloupec, starší data zůstanou.
- Každá odpověď má čas odeslání a náhodné ID. Jména se nesbírají. E-mail (rodiče, veřejnost) je nepovinný a ukládá se jen se zaškrtnutým souhlasem.
- Skryté pole chrání před roboty. Hodnoty začínající `=`, `+`, `-`, `@` se ukládají jako text, ne jako vzorec.
- Test bez tabulky: otevřete stránku s `?test=1` – odesílaná data se vypíšou do konzole prohlížeče.

## Úprava otázek

Typy otázek: `jedna` (jedna možnost), `vice` (více možností, `max`, `jine: true`), `skala` (1–5), `matice` (více položek na stejné škále), `cislo`, `pocty`, `text`, `email`. Podmíněné zobrazení: `zobrazit: { id: 'otazka', hodnoty: ['Ano'] }`.
