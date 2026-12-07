import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { posix as paths } from "node:path";
import JSZip from "jszip";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import PptxGenJS from "pptxgenjs";

const P = "http://schemas.openxmlformats.org/presentationml/2006/main";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PR = "http://schemas.openxmlformats.org/package/2006/relationships";
const CT = "http://schemas.openxmlformats.org/package/2006/content-types";
const A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const markerNs = "urn:qamar:synthetic-extension";
const sampleLeak = "Pellory";
const doc = (xml: string) => new DOMParser({
  onError(level, message) { throw new Error(level + ": " + message); },
}).parseFromString(xml, "application/xml");
const xml = (node: Parameters<XMLSerializer["serializeToString"]>[0]) =>
  new XMLSerializer().serializeToString(node);
async function read(zip: JSZip, path: string) {
  const part = zip.file(path);
  assert(part, "Missing part " + path);
  return part.async("string");
}
function members(zip: JSZip) {
  return Object.keys(zip.files).filter(path => !zip.files[path].dir).sort();
}
function relPath(owner: string) {
  return owner ? paths.join(paths.dirname(owner), "_rels", paths.basename(owner) + ".rels") : "_rels/.rels";
}
function resolve(owner: string, target: string) {
  const resolved = target.startsWith("/")
    ? paths.normalize(target).slice(1)
    : paths.join(owner ? paths.dirname(owner) : "", target);
  assert(!resolved.startsWith("../"), "Relationship escapes package");
  return resolved;
}
function permittedRelationship(type: string) {
  return new Set([
    "officeDocument", "core-properties", "extended-properties",
    "slide", "slideMaster", "slideLayout", "theme", "presProps", "viewProps", "tableStyles",
  ]).has(type.split("/").at(-1)!);
}
const approved = [
  { slot: "cover", source: "ppt/slides/slide1.xml", relId: "rId101", id: 256 },
  { slot: "soi-1", source: "ppt/slides/slide4.xml", relId: "rId102", id: 259 },
  { slot: "soi-2", source: "ppt/slides/slide3.xml", relId: "rId103", id: 258 },
];

async function makeSkeleton() {
  const deck = new PptxGenJS();
  deck.layout = "LAYOUT_WIDE";
  deck.addSlide().addText("COVER_SLOT", { x: 1, y: 1, w: 11, h: 1 });
  deck.addSlide().addText("Pellory Payments — restricted company page", { x: 1, y: 1, w: 11, h: 1 });
  deck.addSlide().addText("SOI_PAGE_TWO_SLOT", { x: 1, y: 1, w: 11, h: 1 });
  deck.addSlide().addText("SOI_PAGE_ONE_SLOT", { x: 1, y: 1, w: 11, h: 1 });
  const zip = await JSZip.loadAsync(await deck.write({ outputType: "nodebuffer" }) as Buffer);

  const cover = doc(await read(zip, approved[0].source));
  const extensions = cover.createElementNS(P, "p:extLst");
  const extension = cover.createElementNS(P, "p:ext");
  extension.setAttribute("uri", "{2DA124B5-B37E-4062-8D7A-132129F21234}");
  const payload = cover.createElementNS(markerNs, "synthetic:proof");
  payload.setAttribute("expected", "untouched");
  payload.appendChild(cover.createTextNode("Keep & escape correctly"));
  extension.appendChild(payload);
  extensions.appendChild(extension);
  cover.documentElement!.appendChild(extensions);
  zip.file(approved[0].source, xml(cover));

  zip.file("ppt/notesSlides/notesSlide999.xml", "<note>Pellory private note</note>");
  const workbook = new JSZip();
  workbook.file("xl/sharedStrings.xml", "<sst><si><t>Pellory private workbook row</t></si></sst>");
  zip.file("ppt/embeddings/stale.xlsx", await workbook.generateAsync({ type: "nodebuffer" }));
  return zip;
}

const bindings = new Map([
  ["COVER_SLOT", "Prepared for Qamar Crescent Investments W.L.L."],
  ["SOI_PAGE_ONE_SLOT", "Schedule of Investments page 1: Holdings 01–14"],
  ["SOI_PAGE_TWO_SLOT", "Schedule of Investments page 2: Holding 15; approved SOI total"],
]);

async function assemble(source: JSZip) {
  const output = new JSZip();
  const owner = "ppt/presentation.xml";
  const presentation = doc(await read(source, owner));
  const list = presentation.getElementsByTagNameNS(P, "sldIdLst").item(0)!;
  for (const child of Array.from(list.childNodes)) {
    if (child.nodeType === 1 && child.localName === "sldId" && child.namespaceURI === P) {
      list.removeChild(child);
    }
  }
  const presentationRels = doc(await read(source, relPath(owner)));
  for (const rel of Array.from(presentationRels.getElementsByTagNameNS(PR, "Relationship"))) {
    if (rel.getAttribute("Type") === R + "/slide") rel.parentNode!.removeChild(rel);
  }
  for (const slide of approved) {
    const node = presentation.createElementNS(P, "p:sldId");
    node.setAttribute("id", String(slide.id));
    node.setAttributeNS(R, "r:id", slide.relId);
    list.appendChild(node);
    const rel = presentationRels.createElementNS(PR, "Relationship");
    rel.setAttribute("Id", slide.relId);
    rel.setAttribute("Type", R + "/slide");
    rel.setAttribute("Target", paths.relative("ppt", slide.source));
    presentationRels.documentElement!.appendChild(rel);

    const part = doc(await read(source, slide.source));
    const slot = Array.from(part.getElementsByTagNameNS(A, "t"))
      .filter(run => bindings.has(run.textContent!));
    assert.equal(slot.length, 1, "Require exactly one approved binding");
    slot[0].textContent = bindings.get(slot[0].textContent!)!;
    output.file(slide.source, xml(part));
  }
  output.file(owner, xml(presentation));
  output.file(relPath(owner), xml(presentationRels));

  const visited = new Set<string>();
  async function copyApprovedDependencies(sourcePart: string) {
    if (visited.has(sourcePart)) return;
    visited.add(sourcePart);
    if (sourcePart && !output.file(sourcePart)) {
      const sourceEntry = source.file(sourcePart);
      assert(sourceEntry, "Unresolvable dependency: " + sourcePart);
      output.file(sourcePart, await sourceEntry.async("nodebuffer"));
    }
    const rels = relPath(sourcePart);
    const relationships = output.file(rels) ?? source.file(rels);
    if (!relationships) return;
    const part = doc(await relationships.async("string"));
    const keep = Array.from(part.getElementsByTagNameNS(PR, "Relationship"));
    for (const relationship of keep) {
      if (!permittedRelationship(relationship.getAttribute("Type")!) ||
          relationship.getAttribute("TargetMode") === "External") {
        relationship.parentNode!.removeChild(relationship);
        continue;
      }
      await copyApprovedDependencies(resolve(sourcePart, relationship.getAttribute("Target")!));
    }
    output.file(rels, xml(part));
  }
  await copyApprovedDependencies("");

  const types = doc(await read(source, "[Content_Types].xml"));
  for (const override of Array.from(types.getElementsByTagNameNS(CT, "Override"))) {
    if (!output.file(override.getAttribute("PartName")!.slice(1))) override.parentNode!.removeChild(override);
  }
  output.file("[Content_Types].xml", xml(types));
  return output;
}

async function audit(zip: JSZip, expected: string[]) {
  assert.deepEqual(members(zip), expected, "Unexpected package member");
  const visited = new Set<string>();
  async function walk(owner: string) {
    if (visited.has(owner)) return;
    visited.add(owner);
    if (owner) assert(zip.file(owner), "Dangling package target");
    const entry = zip.file(relPath(owner));
    if (!entry) return;
    const all = Array.from(doc(await entry.async("string")).getElementsByTagNameNS(PR, "Relationship"));
    const ids = new Set<string>();
    for (const rel of all) {
      const id = rel.getAttribute("Id")!;
      assert(!ids.has(id), "Duplicate relationship ID");
      ids.add(id);
      assert.notEqual(rel.getAttribute("TargetMode"), "External");
      await walk(resolve(owner, rel.getAttribute("Target")!));
    }
  }
  await walk("");
  for (const file of members(zip)) {
    if (file.endsWith(".xml") || file.endsWith(".rels")) {
      assert(!(await read(zip, file)).includes(sampleLeak), "Restricted fixture marker in " + file);
    }
    if (file.endsWith(".xlsx")) {
      const workbook = await JSZip.loadAsync(await zip.file(file)!.async("nodebuffer"));
      for (const entry of members(workbook)) {
        assert(!(await read(workbook, entry)).includes(sampleLeak), "Restricted fixture marker in workbook");
      }
    }
  }
}

const fixture = await makeSkeleton();
const clean = await assemble(fixture);
const baseline = members(clean);
const bytes = await clean.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
const reopened = await JSZip.loadAsync(bytes, { checkCRC32: true });

await audit(reopened, baseline);
const ppt = doc(await read(reopened, "ppt/presentation.xml"));
const slideIds = Array.from(ppt.getElementsByTagNameNS(P, "sldId")).map(node => node.getAttributeNS(R, "id"));
assert.deepEqual(slideIds, approved.map(s => s.relId));
console.log("PASS 1: presentation.xml retains the intended order despite nonsequential part filenames");

const rels = doc(await read(reopened, "ppt/_rels/presentation.xml.rels"));
const slideEdges = Array.from(rels.getElementsByTagNameNS(PR, "Relationship"))
  .filter(rel => rel.getAttribute("Type") === R + "/slide");
assert.equal(slideEdges.length, slideIds.length);
assert.deepEqual(slideIds.map(id => slideEdges.find(rel => rel.getAttribute("Id") === id)!.getAttribute("Target")),
  approved.map(s => paths.relative("ppt", s.source)));
assert(!reopened.file("ppt/slides/slide2.xml"));
console.log("PASS 2: presentation relationships resolve in order and the Pellory slide entry is physically absent");

const contentTypes = doc(await read(reopened, "[Content_Types].xml"));
for (const entry of Array.from(contentTypes.getElementsByTagNameNS(CT, "Override"))) {
  assert(reopened.file(entry.getAttribute("PartName")!.slice(1)), "Stale part declaration");
}
console.log("PASS 3: output relationship graph and content-type overrides resolve");

const cover = doc(await read(reopened, approved[0].source));
const marker = cover.getElementsByTagNameNS(markerNs, "proof").item(0);
assert.equal(marker?.getAttribute("expected"), "untouched");
assert.equal(marker?.textContent, "Keep & escape correctly");
assert((await read(reopened, approved[0].source)).includes(bindings.get("COVER_SLOT")!));
console.log("PASS 4: unknown namespaced extension and Qamar's text binding survive round-trip");

assert(!reopened.file("ppt/notesSlides/notesSlide999.xml"));
assert(!reopened.file("ppt/embeddings/stale.xlsx"));
assert(!(await read(reopened, approved[1].source)).includes(sampleLeak));
console.log("PASS 5: seeded orphaned notes and workbook are excluded from the new ZIP");

const hidden = await JSZip.loadAsync(bytes);
hidden.file("ppt/notesSlides/notesSlide999.xml", "<note>Pellory</note>");
await assert.rejects(audit(hidden, baseline), /Unexpected package member/);
console.log("PASS 6: reinserting a hidden note fails the package audit");

const hiddenWorkbook = await JSZip.loadAsync(bytes);
const workbookPath = "ppt/embeddings/stale.xlsx";
hiddenWorkbook.file(workbookPath, await fixture.file(workbookPath)!.async("nodebuffer"));
await assert.rejects(audit(hiddenWorkbook, [...baseline, workbookPath].sort()), /Restricted fixture marker in workbook/);
console.log("PASS 7: restricted content inside a nested workbook fails even when the member path is expected");

const dangling = await JSZip.loadAsync(bytes);
dangling.remove(approved[1].source);
await assert.rejects(audit(dangling, baseline.filter(entry => entry !== approved[1].source)), /Dangling package target/);
console.log("PASS 8: a dangling slide relationship fails the audit");

await writeFile("qamar-synthetic.pptx", bytes);
