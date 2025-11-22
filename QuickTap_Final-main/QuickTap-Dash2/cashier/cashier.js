let currentOrder = [];

function loadMenu() {
  const menuList = document.getElementById("menuList");
  menuList.innerHTML = "";
  
  db.collection("Products").get().then(snap => {
    snap.forEach(doc => {
      const d = doc.data();
      const item = document.createElement("div");
      item.className = "menu-item";
      item.innerHTML = `
        <div class="menu-item-name">${d.product_name}</div>
        <div class="menu-item-price">₱${d.product_price}</div>
        <div class="menu-item-size">${d.size}</div>
      `;
      item.onclick = () => addToOrder(doc.id, d.product_name, d.product_price);
      menuList.appendChild(item);
    });
  });
}

function addToOrder(productId, productName, productPrice) {
  const existing = currentOrder.find(item => item.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    currentOrder.push({
      id: productId,
      name: productName,
      price: productPrice,
      qty: 1
    });
  }
  updateOrderDisplay();
  showMessage("Added to order!", "success");
}

function updateOrderDisplay() {
  const orderBody = document.getElementById("orderBody");
  orderBody.innerHTML = "";
  let total = 0;
  
  currentOrder.forEach((item, idx) => {
    const itemTotal = item.price * item.qty;
    total += itemTotal;
    
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>₱${item.price}</td>
      <td>
        <button onclick="changeQty(${idx}, -1)">-</button>
        ${item.qty}
        <button onclick="changeQty(${idx}, 1)">+</button>
      </td>
      <td>₱${itemTotal}</td>
      <td><button onclick="removeFromOrder(${idx})">Remove</button></td>
    `;
    orderBody.appendChild(row);
  });
  
  document.getElementById("orderTotal").textContent = total.toFixed(2);
}

window.changeQty = function(idx, delta) {
  currentOrder[idx].qty += delta;
  if (currentOrder[idx].qty <= 0) {
    removeFromOrder(idx);
  } else {
    updateOrderDisplay();
  }
};

window.removeFromOrder = function(idx) {
  currentOrder.splice(idx, 1);
  updateOrderDisplay();
};

window.completeOrder = function() {
  const custId = document.getElementById("custId").value;
  if (currentOrder.length === 0) {
    showMessage("Add items to order first!", "error");
    return;
  }
  
  currentOrder.forEach(item => {
    db.collection("Orders").add({
      customer_id: custId,
      product_id: item.id,
      quantity: item.qty,
      timestamp: new Date()
    });
  });
  
  showMessage("Order completed!", "success");
  clearOrder();
};

window.clearOrder = function() {
  currentOrder = [];
  updateOrderDisplay();
  document.getElementById("custId").value = "";
};

window.printReceipt = function() {
  window.print();
};

function showPage(pg) {
  document.querySelectorAll('.page').forEach(p => p.style.display='none');
  document.getElementById(pg).style.display='block';
  if (pg === 'current') updateOrderDisplay();
}

function showMessage(msg, type) {
  const container = document.getElementById("statusMessage");
  container.innerHTML = `<div class="${type}">${msg}</div>`;
  setTimeout(() => container.innerHTML = "", 2500);
}

loadMenu();
