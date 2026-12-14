import { editorialProduct } from "./editorial-product.js?v=quality-4";
import {renderFood} from "./food-ui.js?v=quality-4";
import { loadPreferences } from "./preferences-store.js";
import { renderLibrary } from "./library-ui.js";
import { lookupProduct, originAssessment } from "./product-engine.js";
import {
  validateBarcode,
  normalizeBarcode,
  lookupPrefix,
  evaluateOrigin
} from "./barcode.js";

const $ = id => document.getElementById(id);
const KEY = "mansha.collection.v1";

const countries = {
  SA: "السعودية",
  GB: "بريطانيا",
  DE: "ألمانيا",
  EG: "مصر",
  AE: "الإمارات"
};

const [prefixes, preferences] = await Promise.all([
  fetch("./data/gs1-prefixes.json").then(r => r.json()),
  loadPreferences()
]);

function readCollection() {
  try {
    const records = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function saveCollection(records) {
  localStorage.setItem(KEY, JSON.stringify(records));
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function fact(label, value) {
  const row = element("div", null, "fact");
  row.append(
    element("span", label),
    element("strong", value || "غير متوفر")
  );
  return row;
}



let requestId = 0;

async function searchProduct(raw) {
  const id = ++requestId;
  const code = normalizeBarcode(raw);
  const result = $("result");
  result.hidden = false;
  result.replaceChildren();

  if (!validateBarcode(code)) {
    result.append(element("p", "رقم الباركود غير صالح."));
    return;
  }

  const prefix = lookupPrefix(code, prefixes);
  result.append(element("p", "جارٍ البحث عن المنتج..."));

  let storage; try { storage = localStorage; } catch {}
  const lookup = await lookupProduct(code, {storage});
  const product = lookup.product;
  const status = ({local:'قاعدة مَنشأ — Open Food Facts (نسخة محفوظة)',live:'بيانات من Open Food Facts',cached:'نتيجة محفوظة مؤقتًا',stale:'تعذر الاتصال — بيانات محفوظة قديمة',missing:'المنتج غير موجود في المصدر',error:'تعذر الاتصال بالمصدر'})[lookup.status];

  if (id !== requestId) return;

  result.replaceChildren();

  const head = element("div", null, "product-head");
  if (product?.image_front_url?.startsWith("https://") || product?.image_url?.startsWith("https://")) {
    const image = document.createElement("img");
    image.src = product.image_front_url?.startsWith("https://") ? product.image_front_url : product.image_url;
    image.addEventListener("error", () => { image.hidden = true; }, {once:true});
    image.alt = "صورة المنتج";
    head.append(image);
  }

  const info = element("div");
  info.append(
    element("h2", product?.product_name_ar || product?.product_name || "منتج جديد"),
    element("p", product?.brands || ""),
    element("small", status)
  );

  head.append(info);
  result.append(head);
  document.dispatchEvent(new CustomEvent("mansha-view", {detail:"product"}));


  const overview = element("div", null, "product-overview");
  const facts = element("details", null, "product-facts");
  facts.append(element("summary", "تفاصيل الباركود ومصدر البيانات"));
  facts.append(
    fact("الباركود", code),
    fact("جهة تخصيص الرقم",
      prefix?.ar || "غير متوفرة في القاعدة الأولية"),
    fact("مكان التصنيع في المصدر",
      product?.manufacturing_places || "غير معروف"),
    fact("الوزن", product?.quantity)
  );

  facts.append(element("p",
    "تحققي من بلد التصنيع على العبوة نفسها.",
    "hint"
  ));

  const assessment = originAssessment(product?.manufacturing_places, preferences);
  const messages = {preferred:'المنشأ المسجل يتوافق مع تفضيلاتك',avoid:'المنشأ المسجل ضمن قائمة التجنب الشخصية',neutral:'لا توجد تفضيلات محددة',unverified:'لا يمكن مطابقة المنشأ تلقائيًا؛ راجعي العبوة'};
  facts.append(element('p', messages[assessment.verdict], 'hint'));
  if (lookup.time) facts.append(fact('تاريخ جلب البيانات', new Date(lookup.time).toLocaleString('ar-SA')));
  if (product) {
    const source = element('a', 'عرض سجل المنتج في Open Food Facts');
    source.href = 'https://world.openfoodfacts.org/product/' + encodeURIComponent(code);
    source.target = '_blank'; source.rel = 'noopener noreferrer';
    facts.append(source);
  }
  const summary = element("div", null, "product-summary");
  summary.append(fact("بلد التصنيع المسجل", product?.manufacturing_places || "غير معروف"), fact("الوزن", product?.quantity), element("p", messages[assessment.verdict], "hint"));
  info.append(summary);
  editorialProduct(head, info, product);
  overview.append(renderFood(product), facts);
  result.append(overview);

  const editor = element("div", null, "editor");
  editor.append(element("h3", "سجّلي نسختك من المنتج"));

  const name = document.createElement("input");
  name.placeholder = "اسم المنتج";
  name.value = product?.product_name_ar || product?.product_name || "";

  const origin = document.createElement("select");
  for (const [value, label] of Object.entries({
    "": "بلد التصنيع المكتوب على العبوة",
    ...countries,
    OTHER: "دولة أخرى"
  })) {
    const option = element("option", label);
    option.value = value;
    origin.append(option);
  }

  const other = document.createElement("input");
  other.placeholder = "اكتبي بلد التصنيع";
  other.hidden = true;

  const verdict = element("p", "المنشأ غير متحقق.");

  origin.addEventListener("change", () => {
    other.hidden = origin.value !== "OTHER";

    const messages = {
      preferred: "يتوافق مع تفضيلاتك الشخصية.",
      avoid: "ضمن قائمة التجنب الشخصية.",
      neutral: "لا توجد تفضيلات محددة لهذه الدولة.",
      unverified: "المنشأ غير متحقق."
    };

    verdict.textContent = messages[
      evaluateOrigin(origin.value, preferences)
    ];
  });

  const experience = document.createElement("select");
  for (const label of [
    "لم أجرّبه بعد",
    "أعجبني",
    "لم يعجبني"
  ]) {
    experience.append(element("option", label));
  }

  const notes = document.createElement("textarea");
  notes.placeholder = "ملاحظاتي عن الطعم والجودة...";
  notes.rows = 3;

  const save = element("button", "حفظ في مكتبتي");

  save.addEventListener("click", () => {
    if (!name.value.trim()) {
      name.focus();
      return;
    }

    if (origin.value === "OTHER" && !other.value.trim()) {
      other.focus();
      return;
    }

    const records = readCollection();

    records.unshift({
      id: crypto.randomUUID(),
      code,
      name: name.value.trim(),
      brand: product?.brands || "",
      image: product?.image_url || "",
      origin: origin.value === "OTHER"
        ? other.value.trim()
        : countries[origin.value] || "غير معروف",
      originSource: origin.value
        ? "user-reported-label"
        : "unknown",
      experience: experience.value,
      notes: notes.value.trim(),
      date: new Date().toISOString()
    });

    try {
      saveCollection(records);
      save.textContent = "تم الحفظ ✓";
      save.disabled = true;
      renderCollection();
    } catch {
      verdict.textContent = "تعذر الحفظ على الجهاز.";
    }
  });

  editor.append(name, origin, other, verdict,
    experience, notes, save);

  const saved = element("details", null, "result-editor");
  saved.append(element("summary", "أضف إلى مختاراتي"), editor);
  result.append(saved);
}

function renderCollection() {
  renderLibrary($("collection"), readCollection(), saveCollection);
}

$("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  searchProduct($("barcode").value);
});

renderCollection();

const requestedBarcode = new URLSearchParams(location.search).get("barcode");
if (requestedBarcode && !new URLSearchParams(location.search).has("page")) { $("barcode").value = requestedBarcode; searchProduct(requestedBarcode); }
