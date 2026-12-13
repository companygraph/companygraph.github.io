// The deliverable is rendered pages, so the tests are assertions against a rendered DOM.
// Run against a served copy of the repo: python3 -m http.server 8000
import { chromium } from "playwright";
import { DESIGN_CHECKS, SYSTEM_FACES } from "@robertblust/design/verify/design";
import { STAGE_CHECKS } from "@robertblust/design/verify/stage";
import { MODEL_PAGE_CHECKS } from "@robertblust/design/verify/model-pages";
import { pageChecks } from "@robertblust/design/verify/pages";
import { runSuite } from "@robertblust/design/verify/suite";

const BASE = process.env.BASE || "http://localhost:8000";
// The public origin, in one place. It was hardcoded in `card`, in the sitemap's expected
// list, and in the seo fetch rewrite — and *derived* in the seo origin filter, by rewriting
// a literal "http://localhost:8000". Run with BASE=http://127.0.0.1:8000 and that derivation
// produced a filter nothing matched, so every URL in every graph was skipped and the check
// printed ✓ having fetched none of them.
const SITE = "https://companygraph.io";

// What every prose footer reads, left to right. The check compares this to the rendered DOM,
// so it is the one place that decides the order — and the German labels never appear here
// because the suite loads each page in its source language.
// The last entry is the file the landing page draws, CompanyGraph's own model, so a person or a
// crawler reading any page without running it can reach the data. The label is the filename,
// the same in both languages, so it carries no data-de.
// The German nav no longer fits one row at desktop width and collapses to the menu, which is the
// nav fit fence doing its work; a label inside the closed menu is not visible text, so no
// `shows` list names a nav label. Every label's German is still held by the translates walk
// over each element that carries data-de, visible or not.
const FOOTER = ["Robert Blust", "GitHub", "License", "Privacy", "company.json"];

const PAGES = [
  { path: "/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /CompanyGraph/, lang: "en", sourceLang: "en", home: { model: "/company.json" },
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    // fences is not empty here — this page keeps stage contract, its own glue to the model,
    // fenced as it always was. tokenVersion reads tokens.css's own opening comment whenever
    // the page does not declare the design tokens fence itself, which this page satisfies by
    // keeping only stage contract.
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: ["stage contract"], fits: true,
    // "TALKS" is the nav's first and only link. Asserted here rather than in `links`,
    // which requires target=_blank — wrong for chrome pointing at another page on this
    // same domain, which should stay in the tab the reader is already in.
    //
    // Upper case because `contains` reads `body.innerText`, which is the RENDERED text:
    // the nav sets `text-transform:uppercase`, so the markup's "Talks" arrives here as
    // "TALKS". Asserting the markup's casing fails against a page that is perfectly
    // correct — which is exactly what happened when this line was first written.
    contains: ["Everything a company knows", "One graph", "CompanyGraph", "CLI", "TALKS", "MODEL", "BILLING",
               // The hero carries no button of its own — the talk is the nav's `TALKS` link,
               // the CLI and the vocabulary are tiles in the vision section below. This is
               // the vision section's third tile, named here rather than left to `internalLinks`
               // because a tile's own words are worth holding, not only its target.
               "Try the CLI"],
    links: ["https://github.com/companygraph",
            "https://github.com/companygraph/meta-model/blob/HEAD/LICENSE",
            "https://blust.ch/"],
    // `noNewTab` already asserts nothing outside a slide opens a new tab, which covers this
    // page whole; what `sameTab` adds is the name. The nav gained one item and the check
    // that would have caught it opening elsewhere never mentioned it, so it is named here.
    // The vision section's third tile goes to the setup page, on this domain, so it stays in
    // the tab.
    sameTab: ["model/", "cli/"],
    internalLinks: true,
    // The German half, named by what the reader must see and what must stop being
    // visible. Strings, not element counts: a translation that never got applied leaves
    // the English standing, and that is the failure worth naming.
    translates: { lang: "de",
      // The head, not just the body: this page carried an id="metadesc" that nothing acted
      // on, so a German visitor read an English title and description under lang="de".
      // Declared here so the swap cannot quietly go away again.
                  shows: ["Alles, was eine Firma weiss", "Ein einziger Graph", "DIE VISION", "Drei Werte – jeder mit dem", "Die CLI ausprobieren"],
                  hides: ["Everything a company", "THE VISION", "Try the CLI"] },
    // The landing page draws CompanyGraph's own model, so it is held to what /model/ and
    // /example/ are: `graph` reads company.json, the file the page names, and walks what it
    // draws, so no name from the model is written here.
    card: true, cardBase: SITE, graph: true, divider: true },
  // The privacy page. Its claims are checkable, so verify checks them rather than trusting
  // the prose: a page that says it makes no third-party request must make none, and
  // `sameOrigin` is the only check that can see that.
  { path: "/privacy/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /CompanyGraph/, lang: "en", sourceLang: "en",
    contains: ["This site collects", "There is no imprint yet"],
    links: ["https://github.com/companygraph"],
    sameTab: ["../talks/", "../model/", "../cli/", "../billing/", "../", "./"],
    sameOrigin: true,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    // fences reads the served HTML for named marker comments, and this page carries none of the
    // stylesheet fences (its surfaces lineage block is the script design:check holds byte for byte):
    // design tokens, header contract, title contract, prose reset and prose footer are
    // what tokens.css and page.css supply instead. An empty list satisfies the per-page
    // check (nothing named is missing) and runSuite's own gate, which only asks that every
    // page in PAGES carry the key at all (an empty array is truthy). tokenVersion's gate is
    // the same shape: since @robertblust/design v0.80.3 it reads the release out of the
    // linked tokens.css file's own opening comment whenever the page does not declare the
    // design tokens fence itself, so this page needs no hand-written comment naming the
    // version. tokens, sky, header, monoScope, monoDefined and contrast read computed
    // style, which a linked stylesheet satisfies exactly as a fenced one did, and stay
    // declared.
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: [], fits: true,
    card: true, cardBase: SITE, internalLinks: true, privacyPath: true },
  // The command line's page. Its commands name GitHub releases, and the page itself still
  // fetches nothing from another origin, which `sameOrigin` holds it to as it holds Privacy.
  { path: "/cli/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /CLI/, lang: "en", sourceLang: "en",
    contains: ["One command", "does it", "Run it", "What the menu does", "Make a model", "Obsidian plugin", "What Obsidian still asks", "Without the menu"],
    translates: { lang: "de",
      shows: ["Ein Befehl", "Starten", "Was das Menü tut", "Ein Modell anlegen", "Was Obsidian noch fragt", "Ohne Menü"],
      hides: ["One command", "Run it", "What the menu does", "What Obsidian still asks", "Without the menu"] },
    links: ["https://github.com/companygraph/meta-model#readme", "https://nodejs.org/en/download"],
    sameTab: ["../processes/", "../principles/", "../privacy/", "../", "./"],
    sameOrigin: true,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: [], fits: true,
    card: true, cardBase: SITE, internalLinks: true },
  // Where CompanyGraph's model is published and what makes each place, drawn from company.json
  // by @robertblust/design's writeSurfaces, held by the shared lineage check to the artifact and
  // to where STAGE_PAGE sends a card, which here is the landing page.
  { path: "/surfaces/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /Surfaces/, lang: "en", sourceLang: "en",
    contains: ["Nothing kept beside", "model", "How to read it", "Generated from"],
    translates: { lang: "de",
      shows: ["Wie man es liest", "HERKUNFT DER SURFACES", "Keine Linie ist von Hand gesetzt"], hides: ["How to read it", "SURFACE LINEAGE", "No line is typed"] },
    links: ["https://github.com/companygraph"],
    sameOrigin: true,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    // fences keeps stage contract and drops surfaces: the surfaces CSS is page.css's now,
    // reaching every prose page rather than only this one, per the package README's warning.
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: ["stage contract"], fits: true,
    card: true, cardBase: SITE, internalLinks: true, lineage: true },
  // Who does CompanyGraph's work: one board per process, drawn from company.json by
  // @robertblust/design's writeProcesses, held by the shared board check to the artifact and to where
  // STAGE_PAGE sends a card, which here is the landing page.
  { path: "/processes/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /Processes/, lang: "en", sourceLang: "en",
    contains: ["An agent does the work,", "every", "gate", "How to read it", "Generated from"],
    translates: { lang: "de",
      shows: ["Wie man es liest", "DIE PROZESSE", "Ein Sitz ist kein Mensch"], hides: ["How to read it", "THE PROCESSES", "A seat is not a person"] },
    links: ["https://github.com/companygraph"],
    sameOrigin: true,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    // fences keeps stage contract and drops team: the team CSS is page.css's now, reaching
    // every prose page rather than only this one, per the package README's warning.
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: ["stage contract"], fits: true,
    card: true, cardBase: SITE, internalLinks: true, board: true },
  // CompanyGraph's vision and values, generated from company.json by @robertblust/design's
  // writePrinciples. The model's own words now carry a German translation held to the exact
  // English in build/principles.de.json, so the German check reads one of them: the note that
  // says so, and a value's German name, with the note's English and that value's English gone.
  { path: "/principles/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /Principles/, lang: "en", sourceLang: "en",
    contains: ["Written once", "read by", "Values", "Generated from"],
    translates: { lang: "de",
      shows: ["Werte", "übersetzt aus dem Englischen", "Das Muster beschreiben, nie die Firma"],
      hides: ["Generated from the model, so", "Describe the pattern, never the company"] },
    links: ["https://github.com/companygraph"],
    sameOrigin: true,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: [], fits: true,
    card: true, cardBase: SITE, internalLinks: true },
  // The billing page. It states a commercial model, so the two claims that make it
  // trustworthy are asserted rather than trusted: that the tooling is free forever, and
  // that nothing here is running yet. Drop either and the page starts selling something.
  { path: "/billing/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /CompanyGraph/, lang: "en", sourceLang: "en",
    // "FREE, FOREVER" upper case because `contains` reads rendered text and the card
    // headings are uppercased in CSS — the same trap the nav assertion fell into.
    contains: ["Not per seat", "FREE, FOREVER", "The tooling", "None of this is running today"],
    links: ["https://github.com/companygraph"],
    sameTab: ["../talks/", "../model/", "../cli/", "../privacy/", "../", "./"],
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: [], fits: true,
    card: true, cardBase: SITE, internalLinks: true },
  // The example page. Its one promise is that nothing about the example was written by hand,
  // so the strings asserted here are the page's own prose, never a name from the model —
  // those are asserted by `graph`, which reads them out of the artifact the page names.
  { path: "/example/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /CompanyGraph/, lang: "en", sourceLang: "en",
    contains: ["One company", "drawn", "A solid line means", "How to read it", "Generated from"],
    links: ["https://github.com/companygraph"],
    sameTab: ["../talks/", "../model/", "../billing/", "../privacy/", "../", "./"],
    sameOrigin: true,
    translates: { lang: "de", shows: ["Eine Firma", "gezeichnet", "So lesen Sie das Diagramm", "Seiten"], hides: ["One company", "How to read it"] },
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: ["stage contract"], fits: true,
    card: true, cardBase: SITE, internalLinks: true, graph: true, divider: true },
  // The model page. The same page in every respect the suite can see — one stage, one card,
  // one generated block — so its spec is the example's with its own prose and its own block
  // id. `graph` is what makes that possible: it reads the block the spec names, and every
  // name it asserts comes out of that block, so one check serves both pages without either
  // page's vocabulary appearing here.
  { path: "/model/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /CompanyGraph/, lang: "en", sourceLang: "en",
    contains: ["The model", "drawn", "A dashed line", "How to read it", "Generated from"],
    links: ["https://github.com/companygraph"],
    sameTab: ["../talks/", "../example/", "../billing/", "../privacy/", "../", "./"],
    sameOrigin: true,
    translates: { lang: "de", shows: ["Das Modell", "gezeichnet", "Wie man es liest"], hides: ["The model", "How to read it"] },
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: ["stage contract"], fits: true,
    card: true, cardBase: SITE, internalLinks: true, graph: true, divider: true },

  { path: "/talks/", citeOpens: true, typography: true, footer: FOOTER, storageKeys: true, mobileNav: true, carriesLang: true, headerBaseline: true, navOrder: true, headerFits: true, seo: true, noNewTab: true, title: /talks/i, lang: "en", sourceLang: "en",
    contains: ["CompanyGraph", "meta-model"],
    links: ["https://github.com/companygraph"],
    // "../" is the wordmark, which is the only way back to the model
    // from here now that the nav carries Talks alone. It is shared chrome, so it stays in
    // the tab like the rest. verify can assert the link is here; it can never assert the
    // page on the other side still carries an item back. See CLAUDE.md.
    // "intro/companygraph-en.pdf" is the English deck the download link points at. The
    // German one is reached by data-de-href, which no check here can see: `sameTab` reads
    // the href as delivered, and the swap happens only after a click on the toggle. What
    // this line catches is the path being wrong for everyone; the German half is checked
    // by `translates.dlHref` below.
    sameTab: ["intro/", "./", "../", "../model/", "../cli/", "../privacy/", "../billing/", "intro/companygraph-en.pdf"],
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, header: true, monoScope: true, monoDefined: true, contrast: true, noFlash: "theme", tokenVersion: true, fences: [], fits: true,
    // This page's German description is its tagline's data-de, read at run time, not a string
    // in its de object, so translates cannot take it from the page; the spec names both.
    translates: { lang: "de", shows: ["Vortrag", "Vorträge"], hides: ["Watch the talk"],
                  dlHref: { de: "intro/companygraph-de.pdf", en: "intro/companygraph-en.pdf" },
                  title: "Vorträge · CompanyGraph",
                  desc: "Vorträge über CompanyGraph, das quelloffene Meta-Modell für den Betrieb einer Firma." },
    card: true, cardBase: SITE, internalLinks: true },
  // opensFromFile resolves its file:// probe against process.cwd(), which npm sets to this
  // repo's root — so the suite must be run with `npm run verify` from here, not from elsewhere.
  { path: "/talks/intro/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /CompanyGraph/, lang: "en", sourceLang: "en", wayOut: "../",
    // The deck's outbound links: closing slide points to companygraph.io, slide 10 points
    // to the roadmap. Asserted the same way the index asserts its own: `links` is the only
    // check that fails when an href is simply wrong, so without this line a typo in the
    // deck's call to action would ship silently. Links open in a new tab because a deck a
    // presenter navigates away from is gone.
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    // One width per tier of the transport's own breakpoints, plus two above them. The
    // desktop pair is where the language and theme controls actually disagreed before
    // design v0.27.0; the three narrow widths hold for free today, because each tier
    // restates `min-height` on `.seg button` — they are named so a change to the theme
    // control's padding cannot break one of them unseen.
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/",
            "https://companygraph.io/",
            // The roadmap the slide points at is owned by the organization profile, not by a
            // repository README: the deck says which of these exist, the profile says when.
            "https://github.com/companygraph"],
    slides: 12,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    // This deck links tokens.css and deck.css instead of fencing design tokens, deck
    // transport, deck lockup, deck fit and deck runtime, so fences is empty (fenceOrder no
    // longer applies — there is nothing left to order) and tokenVersion reads tokens.css's
    // own opening comment, exactly as /privacy/'s note explains. readoutInvariant is armed:
    // design:check only proves tokens.css itself matches the pinned release byte for byte,
    // which says nothing about this deck's own remaining <style> rules — a rule added there
    // that names a token differing between the themes is exactly what readoutInvariant
    // exists to catch, and it now reads the :root pair from the linked tokens.css where the
    // deck's own <style> carries none.
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The deck's German is the whole second half of the talk, including every speaker note.
    // `shows` names a string from the title slide's data-de, `hides` its English counterpart.
    // `hides` named "a talk by" until the byline became `Robert Blust · Software Engineer
    // & Architect`, matching every other deck. That string is gone from the slide now, so
    // the assertion would have passed while checking nothing. The byline's title is English
    // in both views now, so the pair is the title slide's subtitle: "Betrieb einer Firma"
    // against "operating a company", present in exactly one language each.
    translates: { lang: "de", shows: ["Betrieb einer Firma"], hides: ["operating a company"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The second deck, built as the first and checked the same way. Its outbound links are the
  // chrome's blust.ch and the closing slide's two repositories; its rests-on chips are links into
  // the graph on this site, which internalLinks covers.
  { path: "/talks/obsidian-plugin/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /Obsidian plugin/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/",
            "https://github.com/companygraph/obsidian-plugin",
            "https://github.com/companygraph/mental-model"],
    slides: 19,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["gelesen aus dem Modell"], hides: ["read from the model it edits"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The third deck, the levels, built as the other two and checked the same way. Its one
  // outbound link is the chrome's blust.ch; its rests-on chips are links into the graph on
  // this site, which internalLinks covers.
  { path: "/talks/levels/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /From one command to fully integrated/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/"],
    slides: 11,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["Stufe für Stufe"], hides: ["level by level"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The fourth deck, what stays when the model changes, built as the levels talk and checked the
  // same way. Its outbound links are the chrome's blust.ch and the credits slide's five.
  { path: "/talks/what-stays/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /What stays when the model changes/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/", "https://typesafe.ai/", "https://docs.typesafe.ai/", "https://en.wikipedia.org/wiki/Thinking,_Fast_and_Slow", "https://github.com/companygraph/meta-model", "https://github.com/companygraph/mental-model"],
    slides: 15,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["welches Modell Sie behalten"], hides: ["which model you keep"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The fifth deck, core and packs, built as the what-stays talk and checked the same way. Its
  // outbound link is the chrome's blust.ch.
  { path: "/talks/core-and-packs/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /One core, and the words your company adds/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/"],
    slides: 12,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["was allen Firmen gemeinsam ist"], hides: ["what every company shares"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The sixth deck, the software pack, built as the talk on core and packs and checked the same
  // way. Its outbound links are the chrome's blust.ch and slide 01's sources.
  { path: "/talks/software-pack/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /Domain-driven design, as pages you can check/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/", "https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf", "https://www.oreilly.com/library/view/domain-driven-design-distilled/9780134434964/", "https://github.com/ddd-crew/bounded-context-canvas", "https://github.com/ddd-crew/aggregate-design-canvas", "https://github.com/ddd-crew/context-mapping", "https://essenceofsoftware.com/", "https://cucumber.io/docs/gherkin/reference/"],
    slides: 13,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["über die innerhalb seiner Grenze eine Prüfung wacht"], hides: ["as pages a check holds to their boundary"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The talk on the organization pack, built as the software pack's talk and checked the same
  // way. Its outbound links are the chrome's blust.ch and slide 01's sources.
  { path: "/talks/organization-pack/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /Two lines through one company/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/", "https://www.w3.org/TR/vocab-org/", "https://schema.org/department", "https://learning.sap.com/courses/organizational-management-in-sap-hcm-for-s-4hana/finding-object-relationships", "https://schemas.liquid-technologies.com/HR-XML/3.1/reportstopositiontype.html", "https://wirtschaftslexikon.gabler.de/definition/einliniensystem-32337", "https://wirtschaftslexikon.gabler.de/definition/mehrliniensystem-41223", "https://wirtschaftslexikon.gabler.de/definition/stelle-42791"],
    slides: 14,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["die zwei Linien, die durch die Firma verlaufen"], hides: ["the two lines that run through them"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  // The talk on the landscape pack, built as the software pack's talk and checked the same
  // way. Its outbound links are the chrome's blust.ch and slide 01's sources.
  { path: "/talks/landscape-pack/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /Your landscape, in ArchiMate’s words/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    links: ["https://blust.ch/", "https://www.opengroup.org/xsd/archimate/"],
    slides: 13,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["in beide Richtungen auf ArchiMate abgebildet"], hides: ["mapped to ArchiMate in both directions"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  { path: "/talks/requirements-pack/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /What someone wants, and what a product is held to/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    // The README's fourteen sources, each linked from slide 1, and the owner's site.
    links: ["https://blust.ch/", "https://alistaircockburn.com/Use%20Case%20Foundation.pdf", "https://www.cs.otago.ac.nz/coursework/cosc461/uctempla.htm", "https://cs.otago.ac.nz/coursework/cosc461/usecases.htm", "https://www.omg.org/spec/UML/2.5.1/PDF", "https://www.ivarjacobson.com/publications/white-papers/use-case-20-e-book", "https://www.iso.org/standard/72089.html", "https://cockpit-v1.ireb.org/media/pages/downloads/cpre-glossary/510f672cfd-1760005471/ireb_cpre_glossary_en_2.2.pdf", "https://www.volere.org/wp-content/uploads/2018/12/snowcard.pdf", "https://www.rfc-editor.org/rfc/rfc2119", "https://pubs.opengroup.org/architecture/archimate30-doc/chap05.html", "https://www.omg.org/spec/SysML/1.7/PDF", "https://www.ida.liu.se/~TDDC88/openup/core.tech.common.extend_supp/guidances/concepts/requirement_attributes_4AC73153.html", "https://www.nasa.gov/wp-content/uploads/2017/12/458490main_trl_definitions.pdf", "https://github.com/github/spec-kit/blob/main/templates/spec-template.md"],
    slides: 16,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["gezeichnet vom MCP-Server"], hides: ["drawn by the MCP server"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
  { path: "/talks/flow-pack/", typography: true, storageKeys: true, opensFromFile: true, carriesLang: true, seo: true, noNewTab: true, title: /Your processes, step by step/, lang: "en", sourceLang: "en", wayOut: "../",
    landing: "../../",
    transportFits: [320, 350, 360, 390, 393, 414, 430],
    transportBaseline: [320, 360, 430, 500, 900, 1280],
    // The README's three linked sources, each linked from slide 1, and the owner's site.
    links: ["https://blust.ch/", "https://www.omg.org/spec/BPMN/2.0.2/", "https://docs.camunda.io/docs/components/best-practices/modeling/naming-bpmn-elements/", "https://docs.camunda.io/docs/components/best-practices/modeling/creating-readable-process-models/"],
    slides: 16,
    fontsLoaded: ["Bricolage Grotesque", "Instrument Sans"], fontsAvailable: true,
    tokens: true, sky: true, monoScope: true, contrast: true, noFlash: "theme", tokenVersion: true, readoutInvariant: true,
    fences: [],
    lockupCollapses: true,
    // The title slide's subtitle, present in exactly one language each.
    translates: { lang: "de", shows: ["gezeichnet als BPMN™-Diagramm"], hides: ["drawn as a BPMN™ diagram"], id: "langDe", backId: "langEn" },
    card: true, cardBase: SITE, internalLinks: true },
];

const CHECKS = {
  ...DESIGN_CHECKS,
  ...STAGE_CHECKS,
  // The Processes board, held to the artifact the page names and to where STAGE_PAGE sends a card.
  ...MODEL_PAGE_CHECKS,
  ...pageChecks({ SITE, BASE }),
  // The deck's length in slides. The arc is twelve slides and the numbering is zero-based
  // everywhere a viewer sees it, so a slide added without its neighbours renumbered — or
  // one dropped by an unclosed attribute swallowing the next <section> — shows up here
  // before it shows up as an audio file that does not exist. The audio filename is derived
  // from the kicker's data-n, so a duplicate number does not just misnumber a slide — it
  // silently plays the wrong clip, with no error anywhere in that path. Checking the count
  // alone cannot catch a duplicate (two slides sharing one number still sum to the right
  // total, with a number missing elsewhere to balance it), so this also asserts the kicker
  // numbers are exactly the zero-padded sequence 00..spec.slides-1, in order.
  async slides(page, spec) {
    const ns = await page.evaluate(() =>
      Array.from(document.querySelectorAll("section.slide .kicker")).map(k => k.dataset.n));
    if (ns.length !== spec.slides) return `${ns.length} slides, expected ${spec.slides}`;
    const want = Array.from({ length: spec.slides }, (_, i) => String(i).padStart(2, "0"));
    const off = want.filter((n, i) => ns[i] !== n);
    return off.length ? `kicker numbers ${JSON.stringify(ns)} are not ${JSON.stringify(want)}` : null;
  },
  // `translates` used to live here — written for this site, by breaking the page three ways and
  // watching it catch each. It is in `@robertblust/design/verify/pages` now, last among the shared
  // checks, so blust.ch and guestgraph.io run the same code; the specs above are what stays.
  // A page must not scroll sideways on a phone. `.bar` wraps the nav below the lockup, but
  // the nav itself was a non-wrapping flex row, so a fourth item pushed the row past the
  // viewport and took the whole document with it — every page with a header, worse in
  // German, and invisible to every other check in this file: the markup is correct, the
  // links work, nothing fails to load, and the page is simply 90px too wide.
  //
  // 390px is the narrowest phone this site is drawn for. Both languages are measured,
  // because German is the wider half and the half that broke first — asserting English
  // alone would have passed over the worse of the two. Runs last, and puts the viewport
  // back, so no earlier check ever sees a resized page.
  // A cite under a chat answer links into the page the tag's data-model names, with the
  // entity's id as the hash and the stage expanded. On this site /model/ draws the meta-model's
  // vocabulary, while the stage that draws the company's own instance, the one
  // mcp.companygraph.io serves, is the home page — so a tag naming /model/ sends every cite
  // to the wrong graph. This holds every page that carries the tag to the home page, and
  // proves once, from the home page's own data, that a cite's address opens the card there.
  async citeOpens(page, spec) {
    const tag = await page.evaluate(() => {
      const t = document.querySelector("script[data-chat]");
      return t ? { model: t.dataset.model || "/model/", resolved: new URL(t.dataset.model || "/model/", location.href).pathname } : null;
    });
    if (!tag) return "no chat tag on a page the spec says carries one";
    if (tag.resolved !== "/") return `the chat tag names ${tag.model}, which resolves to ${tag.resolved} and not the home stage`;
    if (spec.path !== "/") return null;
    const first = await page.evaluate(async () => {
      const link = document.querySelector("link[data-stage]");
      const data = await (await fetch(link.href)).json();
      const e = data.entities.find((x) => x.name);
      return e ? { id: e.id, name: e.name } : null;
    });
    if (!first) return "the home stage's data names no entity to cite";
    await page.goto(BASE + "/?stage=expanded#" + first.id);
    try { await page.waitForFunction((name) => { const b = document.getElementById("cbody"); return b && b.textContent.includes(name); }, first.name, { timeout: 8000 }); }
    catch { return `a cite's address /?stage=expanded#${first.id} did not open the card of ${first.name}`; }
    // Expanded is the family's one modal holding the stage, fetched on arrival, so it is waited for.
    try { await page.waitForFunction(() => { const m = document.querySelector("dialog.rbmodal[open]"); return !!(m && m.contains(document.getElementById("fig"))); }, null, { timeout: 8000 }); }
    catch { await page.goto(BASE + spec.path); return "the card opened but the stage is not expanded, which is what the cite asked for"; }
    await page.goto(BASE + spec.path);
    return null;
  },
  async fits(page, spec) {
    const before = page.viewportSize();
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const toggle = "#" + ((spec.translates && spec.translates.id) || "lde");
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(250);
      const en = await overflow();
      if (en > 0) return `at 390px the document is ${en}px wider than the viewport in English`;
      if (!(await page.evaluate(sel => !!document.querySelector(sel), toggle))) return null;
      await page.click(toggle);
      await page.waitForTimeout(250);
      const de = await overflow();
      await page.click(toggle);
      await page.waitForTimeout(250);
      if (de > 0) return `at 390px the document is ${de}px wider than the viewport in German`;
      return null;
    } finally {
      if (before) { await page.setViewportSize(before); await page.waitForTimeout(250); }
    }
  },
};

const browser = await chromium.launch();
const failures = await runSuite({ browser, SITE, BASE, PAGES, CHECKS, systemFaces: SYSTEM_FACES });
await browser.close();
process.exit(failures ? 1 : 0);
