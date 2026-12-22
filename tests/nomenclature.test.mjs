// Conversion des fiches vers la nomenclature 2027 : node --test tests/nomenclature.test.mjs
import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const lire = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const ouvrir = (stock) => {
  const localStorage = { getItem: (k) => stock[k] ?? null, setItem: (k, v) => { stock[k] = String(v); } };
  return new Function("localStorage", lire("config.js") + lire("services.js") + ";return { CONFIG, COTES, PUBLICS, chargerLivres, versNomenclature };")(localStorage);
};
const fiches = (...f) => ({ "veille-isbn:livres2": JSON.stringify(f.map(([p, c], i) => ({ id: "l" + i, isbn: "", ts: 1, bnf: "na", src: {}, fields: { titre: "T", ...(p && { public: p }), ...(c && { cote: c }) } }))) });
const lus = (livres) => livres.map((l) => [l.fields.public || "", l.fields.cote || ""]);

test("fiches : public et cote convertis, public déduit de l'ancienne cote", () => {
  const s = fiches(["Ado", "JR"], ["", "JBDM"], ["Bébé", "E1DOC"], ["Enfant", "EA"], ["Bébé", "EABB"], ["Adulte", "RROM"], ["", "ABD"], ["", "R"], ["", "MAN"], ["Ado", ""], ["", ""], ["Ado", "EDOC"]);
  assert.deepEqual(lus(ouvrir(s).chargerLivres()), [["Adolescent", "R"], ["Adolescent", "MAN"], ["Petite enfance", "DOC"], ["Enfant", "A"], ["Petite enfance", "A"], ["Adulte", "R♥"],
    ["Adulte", "BD"], ["Adulte", "R"], ["", "MAN"], ["Adolescent", ""], ["", ""], ["Adolescent", "DOC"]]);
  assert.deepEqual(lus(JSON.parse(s["veille-isbn:livres2"])).slice(0, 2), [["Adolescent", "R"], ["Adolescent", "MAN"]], "conversion enregistrée");
});

test("une seule fois : ensuite, R sans public le reste", () => {
  const s = { ...fiches(["", "R"]), "veille-isbn:nomenclature": "2027" };
  assert.deepEqual(lus(ouvrir(s).chargerLivres()), [["", "R"]]);
});

test("toute ancienne cote mène à une cote de la liste, avec un public qui lui convient", () => {
  const { CONFIG, COTES, PUBLICS } = ouvrir({});
  for (const [cote, pub] of Object.values(CONFIG.anciennesCotes)) {
    const c = COTES.find((x) => x.v === cote);
    assert.ok(c && c.pubs.includes(pub) && PUBLICS.includes(pub), `${cote} ${pub}`);
  }
  for (const c of COTES) for (const p of c.pubs || []) assert.ok(PUBLICS.includes(p), `${c.v} ${p}`);
});
