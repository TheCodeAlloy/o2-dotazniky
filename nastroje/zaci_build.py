"""Vygeneruje 6 žákovských dotazníků (podle tříd) do repozitáře o2-dotazniky.

Společné otázky mají stejný název sloupce ve všech třídách, aby šly výsledky porovnat.
"""
import json, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

def V(t, i): return {"t": t, "ikona": i}

ANO_NE_NEVIM = [V("Ano", "🙂"), V("Ne", "🙁"), V("Nevím", "🤷")]

# --- společné otázky (jednodušší a složitější verze) ---------------------------------
def zarizeni(slozite):
    if not slozite:
        return {"id": "zarizeni", "typ": "jedna", "sloupec": "Vlastní zařízení", "povinna": True, "velke": True,
                "otazka": "Máš svůj vlastní mobil nebo tablet?",
                "volby": [V("Ano, mobil", "📱"), V("Ano, tablet", "📲"), V("Ano, hodinky s telefonem", "⌚"), V("Ne", "🚫")]}
    return {"id": "zarizeni", "typ": "vice", "sloupec": "Vlastní zařízení", "povinna": True, "mriz": True,
            "otazka": "Co máš svoje vlastní?", "napoveda": "Můžeš vybrat víc možností.",
            "volby": [V("Mobil", "📱"), V("Chytré hodinky", "⌚"), V("Tablet", "📲"), V("Počítač nebo notebook", "💻"),
                      V("Herní konzoli", "🎮"), V("Nic z toho", "🚫")]}

def cas(uroven):
    if uroven <= 2:
        return {"id": "jak_casto", "typ": "jedna", "sloupec": "Jak často online", "povinna": True, "velke": True,
                "otazka": "Hraješ hry nebo koukáš na videa?",
                "volby": [V("Každý den", "🌞"), V("Někdy", "📅"), V("Skoro vůbec", "🌙")]}
    if uroven <= 4:
        return {"id": "jak_casto", "typ": "jedna", "sloupec": "Jak často online", "povinna": True, "velke": True,
                "otazka": "Jak často jsi na internetu (hry, videa, zprávy)?",
                "volby": [V("Každý den", "🌞"), V("Několikrát za týden", "📅"), V("Málokdy", "🌙"), V("Vůbec", "🚫")]}
    return {"id": "jak_dlouho", "typ": "jedna", "sloupec": "Čas online ve všední den", "povinna": True, "velke": True,
            "otazka": "Kolik času jsi ve všední den na mobilu, počítači nebo konzoli (mimo školu)?",
            "volby": [V("Méně než 1 hodinu", "🕐"), V("1–2 hodiny", "🕑"), V("3–4 hodiny", "🕓"), V("Víc než 4 hodiny", "🕔")]}

def co_dela(uroven):
    volby = [V("Hraju hry", "🎮"), V("Koukám na videa", "▶️"), V("Píšu si s kamarády", "💬"),
             V("Hledám věci do školy", "📚"), V("Povídám si s umělou inteligencí", "🤖"), V("Poslouchám hudbu", "🎵")]
    if uroven >= 5:
        volby += [V("Sociální sítě (TikTok, Instagram…)", "📸"), V("Natáčím nebo tvořím vlastní videa", "🎬")]
    return {"id": "co_dela", "typ": "vice", "sloupec": "Co dělá online", "povinna": True, "mriz": True, "jine": uroven >= 4,
            "otazka": "Co na internetu děláš nejčastěji?", "napoveda": "Můžeš vybrat víc možností.", "volby": volby}

def ai(uroven):
    if uroven <= 2:
        return {"id": "ai", "typ": "jedna", "sloupec": "Zkušenost s AI", "povinna": True, "velke": True,
                "otazka": "Povídal/a sis někdy s robotem v telefonu nebo počítači, který ti odpovídá?",
                "volby": [V("Ano", "🤖"), V("Ne", "🙅"), V("Nevím", "🤷")]}
    return {"id": "ai", "typ": "jedna", "sloupec": "Zkušenost s AI", "povinna": True, "velke": True,
            "otazka": "Povídal/a sis někdy s umělou inteligencí? (například chatbot, hlasový asistent nebo postava ve hře, která odpovídá)",
            "volby": [V("Ano, často", "🤖"), V("Ano, jen párkrát", "🙂"), V("Ne", "🙅"), V("Nevím, co to je", "❓")]}

def pravda(uroven):
    if uroven <= 2:
        return {"id": "pravda", "typ": "jedna", "sloupec": "Je vše na internetu pravda", "povinna": True, "velke": True,
                "otazka": "Je pravda všechno, co uvidíš ve videu nebo v telefonu?",
                "volby": [V("Ano", "👍"), V("Ne", "👎"), V("Nevím", "🤷")]}
    return {"id": "pravda", "typ": "jedna", "sloupec": "Je vše na internetu pravda", "povinna": True, "velke": True,
            "otazka": "Myslíš, že všechno, co uvidíš na internetu nebo ve videu, je pravda?",
            "volby": [V("Ano, všechno je pravda", "👍"), V("Něco je pravda a něco ne", "🤔"), V("Nevím", "🤷")]}

def neprijemne(uroven):
    if uroven <= 2:
        txt = "Viděl/a jsi v telefonu nebo na tabletu něco, co tě vystrašilo nebo ti bylo nepříjemné?"
    elif uroven <= 4:
        txt = "Stalo se ti na internetu něco nepříjemného? Třeba ti někdo napsal něco ošklivého, viděl/a jsi něco, co tě vystrašilo, nebo po tobě někdo cizí něco chtěl."
    else:
        txt = "Zažil/a jsi za poslední rok na internetu něco nepříjemného (urážky, zesměšňování, nevhodný obsah, nátlak)?"
    return {"id": "neprijemne", "typ": "jedna", "sloupec": "Nepříjemný zážitek online", "povinna": True, "velke": True,
            "otazka": txt, "volby": [V("Ano", "😟"), V("Ne", "🙂"), V("Nechci říct", "🤐")]}

def komu(uroven):
    volby = [V("Mámě nebo tátovi", "👪"), V("Paní učitelce / panu učiteli", "🏫"), V("Kamarádovi", "🤝"), V("Nikomu", "🤐")]
    if uroven <= 2:
        return {"id": "komu", "typ": "jedna", "sloupec": "Komu by se svěřil", "povinna": True, "velke": True,
                "otazka": "Kdyby se ti to stalo, komu to řekneš nejdřív?", "volby": volby}
    volby = volby[:3] + [V("Sourozenci", "🧒"), V("Umělé inteligenci", "🤖")] + volby[3:]
    if uroven >= 5:
        volby.insert(5, V("Lince bezpečí nebo jiné poradně", "☎️"))
    return {"id": "komu", "typ": "vice", "sloupec": "Komu by se svěřil", "povinna": True, "mriz": True,
            "otazka": "Kdyby se ti na internetu stalo něco nepříjemného, komu bys to řekl/a?",
            "napoveda": "Můžeš vybrat víc možností.", "volby": volby}

def pravidla():
    return {"id": "pravidla", "typ": "jedna", "sloupec": "Pravidla doma", "povinna": True, "velke": True,
            "otazka": "Máte doma pravidla, jak dlouho a co můžeš dělat na mobilu, tabletu nebo počítači?",
            "volby": [V("Ano", "✅"), V("Ne", "❌"), V("Nevím", "🤷")]}

def chci_vedet(uroven):
    volby = [V("Jak mít bezpečné heslo", "🔒"), V("Jak poznat, co je lež", "🕵️"), V("Jak hrát hry bezpečně", "🎮"),
             V("Co je umělá inteligence", "🤖"), V("Co dělat, když mi někdo online ubližuje", "🛡️"), V("Jak nebýt pořád na mobilu", "⏰")]
    if uroven >= 5:
        volby = [V("Bezpečná hesla a ukradené účty", "🔒"), V("Fake news a deepfake", "🕵️"), V("Jak používat AI do školy a kdy ne", "🤖"),
                 V("Kyberšikana a jak se bránit", "🛡️"), V("Sociální sítě a digitální stopa", "👣"), V("Online podvody a nákupy", "💳"),
                 V("Jak omezit čas na mobilu", "⏰"), V("Seznamování a cizí lidé online", "🧑‍🤝‍🧑")]
    return {"id": "chci_vedet", "typ": "vice", "sloupec": "Co se chce naučit", "povinna": False, "mriz": True,
            "max": 2 if uroven == 3 else 3,
            "otazka": "O čem by ses chtěl/a dozvědět víc?",
            "napoveda": "Vyber nejvýš %d." % (2 if uroven == 3 else 3), "volby": volby}

# --- otázky navíc podle úrovně -------------------------------------------------------
def osobni_udaje():
    return {"id": "osobni_udaje", "typ": "jedna", "sloupec": "Řekl by cizímu adresu", "povinna": True, "velke": True,
            "otazka": "Někdo cizí ti ve hře napíše: „Kde bydlíš?“ Řekneš mu to?",
            "volby": [V("Ano", "🏠"), V("Ne", "🚫"), V("Nevím", "🤷")]}

def heslo(uroven):
    if uroven <= 3:
        return {"id": "heslo", "typ": "jedna", "sloupec": "Sdílení hesla", "povinna": True, "velke": True,
                "otazka": "Kamarád chce tvoje heslo do hry. Dáš mu ho?",
                "volby": [V("Ano", "🔓"), V("Ne", "🔒"), V("Nevím", "🤷")]}
    return {"id": "heslo", "typ": "jedna", "sloupec": "Sdílení hesla", "povinna": True, "velke": True,
            "otazka": "Půjčil/a jsi někdy své heslo kamarádovi nebo spolužákovi?",
            "volby": [V("Ano", "🔓"), V("Ne", "🔒"), V("Nevzpomínám si", "🤷")]}

def poznat():
    return {"id": "poznat", "typ": "jedna", "sloupec": "Umí poznat nepravdu", "povinna": True, "velke": True,
            "otazka": "Poznáš, když video nebo zpráva na internetu není pravdivá?",
            "volby": [V("Ano, většinou poznám", "😊"), V("Někdy", "😐"), V("Nevím, jak to poznat", "😕")]}

def site(uroven):
    return {"id": "site", "typ": "vice", "sloupec": "Účty na sociálních sítích", "povinna": True, "mriz": True,
            "otazka": "Na kterých sítích nebo aplikacích máš vlastní účet?", "napoveda": "Můžeš vybrat víc možností.",
            "volby": [V("YouTube", "▶️"), V("TikTok", "🎵"), V("Instagram", "📸"), V("Snapchat", "👻"),
                      V("WhatsApp nebo Messenger", "💬"), V("Discord", "🎧"), V("Roblox nebo jiná online hra s chatem", "🎮"),
                      V("Nemám žádný", "🚫")]}

def ai_ucel(uroven):
    return {"id": "ai_ucel", "typ": "vice", "sloupec": "K čemu používá AI", "povinna": False, "mriz": True,
            "zobrazit": {"id": "ai", "hodnoty": ["Ano, často", "Ano, jen párkrát"]},
            "otazka": "K čemu umělou inteligenci používáš?", "napoveda": "Můžeš vybrat víc možností.",
            "volby": [V("Domácí úkoly", "📝"), V("Vysvětlení učiva", "💡"), V("Zábava a povídání", "😄"),
                      V("Obrázky nebo videa", "🎨"), V("Rady do života", "🧭"), V("Psaní textů nebo zpráv", "✍️")]}

def ai_overeni():
    return {"id": "ai_overeni", "typ": "jedna", "sloupec": "Ověřuje odpovědi AI", "povinna": False, "velke": True,
            "zobrazit": {"id": "ai", "hodnoty": ["Ano, často", "Ano, jen párkrát"]},
            "otazka": "Ověřuješ si, jestli má umělá inteligence pravdu?",
            "volby": [V("Ano, většinou", "✅"), V("Občas", "🤔"), V("Ne, věřím jí", "🙈")]}

def deepfake():
    return {"id": "deepfake", "typ": "jedna", "sloupec": "Pozná deepfake", "povinna": True, "velke": True,
            "otazka": "Poznáš video nebo fotku, kterou vytvořila umělá inteligence (deepfake)?",
            "volby": [V("Ano, většinou", "😎"), V("Spíš ne", "😐"), V("Ne", "😕"), V("Nevím, co to je", "❓")]}

def cizi_kontakt():
    return {"id": "cizi_kontakt", "typ": "jedna", "sloupec": "Cizí člověk chtěl fotky nebo údaje", "povinna": True, "velke": True,
            "otazka": "Chtěl po tobě někdy online cizí člověk fotky, osobní údaje nebo schůzku?",
            "volby": [V("Ano", "⚠️"), V("Ne", "🙂"), V("Nechci říct", "🤐")]}

def kybersikana_videl():
    return {"id": "kybersikana_videl", "typ": "jedna", "sloupec": "Viděl kyberšikanu", "povinna": True, "velke": True,
            "otazka": "Viděl/a jsi, že se někdo online posmívá nebo ubližuje spolužákovi?",
            "volby": [V("Ano", "👀"), V("Ne", "🙂"), V("Nechci říct", "🤐")]}

def trida(volby):
    return {"id": "trida", "typ": "jedna", "sloupec": "Třída", "povinna": True, "mriz": True, "velke": True,
            "otazka": "Do které třídy chodíš?", "volby": volby}

def nazor():
    return {"id": "nazor", "typ": "text", "sloupec": "Vzkaz od žáka", "povinna": False,
            "otazka": "Chceš nám ještě něco napsat? (nepovinné)"}

# --- definice šesti dotazníků --------------------------------------------------------
STRANKY = [
    dict(soubor="zaci-1.html", skupina="zaci1", trida="1. třída", uroven=1, mladsi=True, cas="3 minuty",
         nadpis="Jak to máš s telefonem?", obrazek="📱🙂",
         uvod="Ahoj! Zeptáme se tě na pár věcí. Klikni na obrázek, který platí pro tebe. Když nevíš, jak se slovo čte, klikni na 🔊 a otázku ti přečteme.",
         otazky=lambda: [zarizeni(False), cas(1), ai(1), pravda(1), osobni_udaje(), neprijemne(1), komu(1)]),
    dict(soubor="zaci-2.html", skupina="zaci2", trida="2. třída", uroven=2, mladsi=True, cas="4 minuty",
         nadpis="Jak to máš s telefonem a internetem?", obrazek="📱🎮🙂",
         uvod="Ahoj! Zeptáme se tě na pár věcí. Klikni na obrázek, který platí pro tebe. Na 🔊 ti otázku přečteme.",
         otazky=lambda: [zarizeni(False), cas(2), ai(2), pravda(2), heslo(2), osobni_udaje(), neprijemne(2), komu(2), pravidla()]),
    dict(soubor="zaci-3.html", skupina="zaci3", trida="3. třída", uroven=3, mladsi=True, cas="5 minut",
         nadpis="Jak to máš s internetem?", obrazek="💻🎮🤖",
         uvod="Ahoj! Chceme vědět, co tě na internetu baví a co by ses chtěl/a naučit. Nejsou tu špatné odpovědi. Na 🔊 ti otázku přečteme.",
         otazky=lambda: [zarizeni(True), cas(3), co_dela(3), ai(3), pravda(3), heslo(3), osobni_udaje(), neprijemne(3), komu(3), pravidla(), chci_vedet(3)]),
    dict(soubor="zaci-4-5.html", skupina="zaci45", trida="4. a 5. třída", uroven=4, mladsi=False, cas="5 minut",
         nadpis="Jak to máš s internetem?", obrazek="💻🤖🕵️",
         uvod="Ahoj! Chceme vědět, co tě na internetu baví a co by ses chtěl/a naučit. Nejsou tu špatné odpovědi. Nepíšeš své jméno, nikdo nepozná, kdo co odpověděl.",
         otazky=lambda: [trida([V("4. třída", "4️⃣"), V("5. třída", "5️⃣")]), zarizeni(True), cas(4), co_dela(4), ai(4),
                         pravda(4), poznat(), heslo(4), neprijemne(4), komu(4), pravidla(), chci_vedet(4)]),
    dict(soubor="zaci-6.html", skupina="zaci6", trida="6. třída", uroven=5, mladsi=False, cas="6 minut",
         nadpis="Ty a internet", obrazek="📱🤖🛡️",
         uvod="Chceme vědět, jak používáš internet a umělou inteligenci a co by ses chtěl/a naučit. Dotazník je anonymní, nikdo nepozná, kdo co odpověděl.",
         otazky=lambda: [zarizeni(True), cas(5), site(5), co_dela(5), ai(5), ai_ucel(5), ai_overeni(), poznat(), heslo(5),
                         neprijemne(5), kybersikana_videl(), komu(5), pravidla(), chci_vedet(5), nazor()]),
    dict(soubor="zaci-7-9.html", skupina="zaci79", trida="7.–9. třída", uroven=6, mladsi=False, cas="7 minut",
         nadpis="Ty, internet a umělá inteligence", obrazek="📱🤖🕵️",
         uvod="Chystáme vzdělávání o bezpečnosti na internetu a umělé inteligenci a chceme, aby tě opravdu zajímalo. Dotazník je anonymní. Odpovídej upřímně.",
         otazky=lambda: [trida([V("7. třída", "7️⃣"), V("8. třída", "8️⃣"), V("9. třída", "9️⃣")]), zarizeni(True), cas(6), site(6),
                         co_dela(6), ai(6), ai_ucel(6), ai_overeni(), deepfake(), heslo(6), neprijemne(6), kybersikana_videl(),
                         cizi_kontakt(), komu(6), pravidla(), chci_vedet(6), nazor()]),
]

SABLONA = """<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Dotazník pro žáky – {trida}</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="wrap">
  <header class="top">
    <p class="skola">Základní škola zítřka, Česká Třebová · {trida}</p>
    <p class="hlavni-obrazek" aria-hidden="true">{obrazek}</p>
    <h1>{nadpis}</h1>
    <p class="uvod">{uvod}</p>
    <p class="pozn">Vyplnění trvá asi {cas}. Když něčemu nerozumíš, zeptej se paní učitelky nebo pana učitele.</p>
  </header>

  <div id="dotaznik"></div>

  <p class="pomoc">Trápí tě něco, co se ti stalo na internetu? Řekni to rodičům nebo paní učitelce. Můžeš také zdarma a anonymně zavolat na <strong>Linku bezpečí 116 111</strong>.</p>
  <footer>Dotazník slouží k přípravě projektu o bezpečném používání internetu a umělé inteligence. Odpovědi jsou anonymní.</footer>
</main>

<script>
window.DOTAZNIK = {data};
</script>
<script src="config.js"></script>
<script src="dotaznik.js"></script>
</body>
</html>
"""

for s in STRANKY:
    data = {"skupina": s["skupina"], "mladsi": s["mladsi"], "velka": s["uroven"] <= 2, "predcitat": s["uroven"] <= 3,
            "opakovat": "Vyplní další žák", "podekovani": "Díky, že jsi nám pomohl/a! Tvoje odpovědi jsme uložili.",
            "otazky": s["otazky"]()}
    js = json.dumps(data, ensure_ascii=False, indent=2)
    html = SABLONA.format(trida=s["trida"], obrazek=s["obrazek"], nadpis=s["nadpis"], uvod=s["uvod"], cas=s["cas"], data=js)
    open(os.path.join(OUT, s["soubor"]), "w", encoding="utf-8").write(html)
    print(s["soubor"], len(data["otazky"]), "otázek")
