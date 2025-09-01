// Wire up interactions for the add/delete features on the order table

const table = document.querySelector("#itemlist-table")
const tbody = table.querySelector("tbody")
const inputItemName = document.querySelector("#itemname-input")
const selectBuyerName = document.querySelector("#name-to-add")
const inputPriceBaht = document.querySelector("#price-to-add")
const addButton = document.querySelector("#addbutton")

function escapeHtml(unsafeText) {
    const div = document.createElement("div")
    div.textContent = unsafeText
    return div.innerHTML
}

function handleClickDelete(event) {
    const row = event.currentTarget.closest("tr")
    const itemName = row.querySelector("td")?.textContent?.trim() || ""
    const confirmed = confirm(`ต้องการลบรายการ "${itemName}" หรือไม่?`)
    if (!confirmed) return
    row.remove()
}

function attachDeleteHandlers(scope) {
    const buttons = (scope || document).querySelectorAll(".deletebutton")
    buttons.forEach(button => {
        button.removeEventListener("click", handleClickDelete)
        button.addEventListener("click", handleClickDelete)
    })
}

function handleAddRow() {
    const itemName = inputItemName.value.trim()
    const buyerName = selectBuyerName.value.trim()
    const price = parseFloat(String(inputPriceBaht.value).trim())

    let errorMessage = ""
    if (!itemName) errorMessage = "กรุณากรอกของที่ฝากซื้อ"
    else if (!buyerName) errorMessage = "กรุณาเลือกชื่อผู้ฝากซื้อ"
    else if (Number.isNaN(price)) errorMessage = "กรุณากรอกราคาเป็นตัวเลข"
    else if (price < 0) errorMessage = "ราคาไม่สามารถติดลบได้"

    if (errorMessage) {
        alert(errorMessage)
        return
    }

    const newRow = document.createElement("tr")
    newRow.className = "item"
    newRow.innerHTML = `
      <td>${escapeHtml(itemName)}</td>
      <td>${escapeHtml(buyerName)}</td>
      <td class="num">${price.toFixed(2)}</td>
      <td><button type="button" class="btn btn-ghost deletebutton">ลบ</button></td>
    `

    tbody.appendChild(newRow)
    attachDeleteHandlers(newRow)

    inputItemName.value = ""
    inputPriceBaht.value = ""
    inputItemName.focus()
}

// Initial bindings
attachDeleteHandlers(document)
addButton.addEventListener("click", handleAddRow)

// Allow pressing Enter to add from any input
[inputItemName, selectBuyerName, inputPriceBaht].forEach(el => {
    el.addEventListener("keydown", e => {
        if (e.key === "Enter") {
            e.preventDefault()
            handleAddRow()
        }
    })
})
