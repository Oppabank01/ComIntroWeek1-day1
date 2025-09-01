// ===== DOM refs =====
const table = document.querySelector("#itemlist-table");
const tbody = table.querySelector("tbody");
const inputItemName = document.querySelector("#itemname-input");
const selectBuyerName = document.querySelector("#name-to-add");
const inputPriceBaht = document.querySelector("#price-to-add");
const addButton = document.querySelector("#addbutton");
const grandTotalEl = document.querySelector("#grand-total");
const personTotalsList = document.querySelector("#person-totals");

// ===== Utils =====
function escapeHtml(unsafeText) {
  const div = document.createElement("div");
  div.textContent = unsafeText;
  return div.innerHTML;
}
function fmt(n) {
  // แสดงทศนิยมเฉพาะเมื่อไม่ลงตัว
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

// ===== Recalculate totals (core) =====
function recalcTotals() {
  let grand = 0;
  const byPerson = new Map(); // name -> sum

  tbody.querySelectorAll("tr.item").forEach(row => {
    const name = row.children[1]?.textContent.trim() || "";
    const priceText = row.children[2]?.textContent.replace(/,/g, "").trim() || "0";
    const price = parseFloat(priceText);
    if (!Number.isFinite(price)) return;

    grand += price;
    byPerson.set(name, (byPerson.get(name) || 0) + price);
  });

  // อัปเดตรวมทั้งหมด
  grandTotalEl.textContent = fmt(grand);

  // อัปเดตรายคน
  personTotalsList.innerHTML = "";
  byPerson.forEach((sum, name) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="totals-name">${escapeHtml(name)}</span>
      <span class="totals-amount">${fmt(sum)}</span>
    `;
    personTotalsList.appendChild(li);
  });
}

// ===== Delete =====
function handleClickDelete(event) {
  const row = event.currentTarget.closest("tr");
  const itemName = row.querySelector("td")?.textContent?.trim() || "";
  const confirmed = confirm(`ต้องการลบรายการ "${itemName}" หรือไม่?`);
  if (!confirmed) return;
  row.remove();
  recalcTotals();
}
function attachDeleteHandlers(scope) {
  (scope || document).querySelectorAll(".deletebutton").forEach(button => {
    button.removeEventListener("click", handleClickDelete);
    button.addEventListener("click", handleClickDelete);
  });
}

// ===== Add row =====
function handleAddRow() {
  const itemName = inputItemName.value.trim();
  const buyerName = selectBuyerName.value.trim();
  const price = parseFloat(String(inputPriceBaht.value).trim());

  let errorMessage = "";
  if (!itemName) errorMessage = "กรุณากรอกของที่ฝากซื้อ";
  else if (!buyerName) errorMessage = "กรุณาเลือกชื่อผู้ฝากซื้อ";
  else if (Number.isNaN(price)) errorMessage = "กรุณากรอกราคาเป็นตัวเลข";
  else if (price < 0) errorMessage = "ราคาไม่สามารถติดลบได้";

  if (errorMessage) {
    alert(errorMessage);
    return;
  }

  const newRow = document.createElement("tr");
  newRow.className = "item";
  newRow.innerHTML = `
    <td>${escapeHtml(itemName)}</td>
    <td>${escapeHtml(buyerName)}</td>
    <td class="num">${fmt(price)}</td>
    <td><button type="button" class="btn btn-ghost deletebutton">ลบ</button></td>
  `;
  tbody.appendChild(newRow);
  attachDeleteHandlers(newRow);

  // เคลียร์ฟอร์ม
  inputItemName.value = "";
  inputPriceBaht.value = "";
  inputItemName.focus();

  recalcTotals();
}

// ===== Bindings =====
attachDeleteHandlers(document);
addButton.addEventListener("click", handleAddRow);
[inputItemName, selectBuyerName, inputPriceBaht].forEach(el => {
  el.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddRow();
    }
  });
});

// คำนวณครั้งแรกจากข้อมูลที่มีอยู่
recalcTotals();
