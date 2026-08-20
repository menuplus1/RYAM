import assert from "node:assert/strict";
import test from "node:test";
import {
  addCompanyToDraft,
  buildLeadPayload,
  buildWhatsAppMessage,
  toggleCompany,
  toggleCompanyService,
  toggleNeed,
} from "../app/site-data.ts";

const empty = { needIds: [], companyIds: [], services: {}, name: "", city: "", details: "", contactTime: "" };

const withNeeds = (...needIds) => needIds.reduce(toggleNeed, empty);

test("selecting needs keeps them all and pulls in their companies", () => {
  const draft = withNeeds("major-projects", "interiors");
  assert.deepEqual(draft.needIds, ["major-projects", "interiors"]);
  assert.deepEqual(draft.companyIds, ["sama", "hood"]);
});

test("deselecting a need drops its company and that company's services", () => {
  let draft = withNeeds("major-projects", "interiors");
  draft = toggleCompanyService(draft, "hood", "الأثاث المخصص");
  draft = toggleNeed(draft, "interiors");
  assert.deepEqual(draft.needIds, ["major-projects"]);
  assert.deepEqual(draft.companyIds, ["sama"]);
  assert.equal(draft.services.hood, undefined);
});

test("\"not sure\" is exclusive in both directions", () => {
  const unsure = toggleNeed(withNeeds("major-projects"), "unsure");
  assert.deepEqual(unsure.needIds, ["unsure"]);
  assert.deepEqual(unsure.companyIds, ["unsure"]);

  const named = toggleCompany(unsure, "lanz");
  assert.deepEqual(named.companyIds, ["lanz"], "picking a company clears unsure");
  assert.deepEqual(toggleCompany(named, "unsure").companyIds, ["unsure"], "picking unsure clears companies");
});

test("companies can be added manually and toggled off with their services", () => {
  let draft = toggleCompany(withNeeds("major-projects"), "leaf");
  draft = toggleCompanyService(draft, "leaf", "نباتات اصطناعية");
  assert.deepEqual(draft.companyIds, ["sama", "leaf"]);
  assert.deepEqual(draft.services.leaf, ["نباتات اصطناعية"]);

  const off = toggleCompany(draft, "leaf");
  assert.deepEqual(off.companyIds, ["sama"]);
  assert.equal(off.services.leaf, undefined);
});

test("requesting from a company page adds to the draft instead of replacing it", () => {
  const draft = addCompanyToDraft(withNeeds("major-projects"), "abraj");
  assert.deepEqual(draft.needIds, ["major-projects", "technology"]);
  assert.deepEqual(draft.companyIds, ["sama", "abraj"]);
});

test("a single selection sends exactly what the visitor typed", () => {
  let draft = { ...withNeeds("cleaning"), details: "تنظيف شقة بعد التشطيب" };
  draft = toggleCompanyService(draft, "broom", "تنظيف ما بعد البناء");
  const payload = buildLeadPayload("ar", draft);
  assert.equal(payload.needSlug, "cleaning");
  assert.equal(payload.companySlug, "broom");
  assert.equal(payload.service, "تنظيف ما بعد البناء");
  assert.equal(payload.details, "تنظيف شقة بعد التشطيب", "no summary block for a single choice");
});

test("multi-selection keeps the primary pairing and lists every choice in details", () => {
  let draft = { ...withNeeds("major-projects", "interiors"), details: "مشروع فيلا متكامل" };
  draft = toggleCompanyService(draft, "sama", "البنية التحتية");
  draft = toggleCompanyService(draft, "hood", "تصميم المطابخ الحديثة");
  draft = toggleCompanyService(draft, "hood", "ديكور المنازل");

  const payload = buildLeadPayload("ar", draft);
  assert.equal(payload.needSlug, "major-projects");
  assert.equal(payload.companySlug, "sama", "primary company matches the primary need");
  assert.equal(payload.service, "البنية التحتية");
  assert.match(payload.details, /هود للمطابخ والديكورات/, "the second company survives in details");
  assert.match(payload.details, /ديكور المنازل/, "its services survive too");
  assert.ok(payload.details.endsWith("مشروع فيلا متكامل"), "visitor text stays last");
});

test("payload stays inside the API limits even with everything selected", () => {
  const allNeeds = ["major-projects", "build-design", "interiors", "technology", "cleaning", "greenery"];
  let draft = { ...withNeeds(...allNeeds), details: "ت".repeat(2000) };
  draft = toggleCompanyService(draft, "sama", "الأعمال المدنية والإنشائية");
  draft = toggleCompanyService(draft, "sama", "الأعمال الكهربائية");
  draft = toggleCompanyService(draft, "lanz", "البناء والتنفيذ");
  draft = toggleCompanyService(draft, "hood", "الأثاث المخصص");
  draft = toggleCompanyService(draft, "abraj", "الشبكات والألياف الضوئية");
  draft = toggleCompanyService(draft, "broom", "الأثاث والسجاد");
  draft = toggleCompanyService(draft, "leaf", "نباتات محنطة");

  const payload = buildLeadPayload("ar", draft);
  assert.ok(payload.service.length <= 160, `service ${payload.service.length} chars`);
  assert.ok(payload.details.length <= 2000, `details ${payload.details.length} chars`);
});

test("routing-only requests send no company and still read clearly", () => {
  const draft = { ...toggleNeed(empty, "unsure"), details: "لست متأكدًا من الجهة المناسبة" };
  const payload = buildLeadPayload("ar", draft);
  assert.equal(payload.companySlug, null);
  assert.equal(payload.service, "");
  assert.match(buildWhatsAppMessage("ar", draft), /توجيه من فريق المجموعة/);
});

test("the WhatsApp message lists each company with its services in both languages", () => {
  let draft = { ...withNeeds("major-projects", "greenery"), name: "أحمد", city: "بغداد", details: "تفاصيل" };
  draft = toggleCompanyService(draft, "sama", "البنية التحتية");
  draft = toggleCompanyService(draft, "leaf", "نباتات اصطناعية");

  const ar = buildWhatsAppMessage("ar", draft);
  assert.match(ar, /الاحتياجات: مشروع كبير أو بنية تحتية، نباتات أو تنسيق أخضر/);
  assert.match(ar, /شركة سما الريام — الخدمات: البنية التحتية/);
  assert.match(ar, /ليف — الخدمات: نباتات اصطناعية/);

  const en = buildWhatsAppMessage("en", draft);
  assert.match(en, /Needs: Major project or infrastructure, Plants or green styling/);
  assert.match(en, /Sama Al Riam Company — Services:/);
});
