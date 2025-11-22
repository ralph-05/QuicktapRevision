// Uses COMPAT Firebase — works 100%

const menuBody = document.getElementById("menuBody");
const statusMessage = document.getElementById("statusMessage");
const addBtn = document.getElementById("addBtn");

const wheelBody = document.getElementById("wheelBody");
const wheelStatusMessage = document.getElementById("wheelStatusMessage");
const addWheelBtn = document.getElementById("addWheelBtn");

let currentDate = new Date();

function showMessage(msg, type, containerId = "statusMessage") {
  const container = document.getElementById(containerId);
  container.innerHTML = `<p class="${type}">${msg}</p>`;
  setTimeout(() => container.innerHTML = "", 2500);
}

function loadMenu() {
  menuBody.innerHTML = "";

  db.collection("Products").get().then(snap => {
    if (snap.empty) {
      menuBody.innerHTML = "<tr><td colspan='6'>No products.</td></tr>";
      return;
    }

    snap.forEach(doc => {
      const d = doc.data();
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>
          <select id="cat_${doc.id}">
            <option value="1" ${d.category_id===1?'selected':''}>Coffee</option>
            <option value="2" ${d.category_id===2?'selected':''}>Non-coffee</option>
            <option value="3" ${d.category_id===3?'selected':''}>Frappe</option>
            <option value="4" ${d.category_id===4?'selected':''}>Soda</option>
            <option value="5" ${d.category_id===5?'selected':''}>Pastries</option>
          </select>
        </td>

        <td>${d.product_id}</td>
        <td>${d.product_name}</td>

        <td>
          <input id="price_${doc.id}" type="number" value="${d.product_price}" style="width:80px">
        </td>

        <td>
          <input id="size_${doc.id}" type="text" value="${d.size}" style="width:60px">
        </td>

        <td>
          <button onclick="updateProduct('${doc.id}')">Update</button>
          <button onclick="deleteProduct('${doc.id}')">Delete</button>
        </td>
      `;

      menuBody.appendChild(row);
    });
  });
}

window.updateProduct = function(id) {
  db.collection("Products").doc(id).update({
    category_id: parseInt(document.getElementById(`cat_${id}`).value),
    product_price: parseFloat(document.getElementById(`price_${id}`).value),
    size: document.getElementById(`size_${id}`).value
  });
  showMessage("Updated!", "success");
};

window.deleteProduct = function(id) {
  db.collection("Products").doc(id).delete();
  showMessage("Deleted!", "success");
  loadMenu();
};

addBtn.onclick = () => {
  const id = document.getElementById("product_id").value;
  db.collection("Products").doc(id).set({
    category_id: parseInt(category_id.value),
    product_id: parseInt(id),
    product_name: product_name.value,
    product_price: parseFloat(product_price.value),
    size: size.value
  }).then(() => {
    showMessage("Added!", "success");
    loadMenu();
  });
};

function loadWheel() {
  wheelBody.innerHTML = "";
  db.collection("WheelNames").get().then(snap => {
    if (snap.empty) {
      wheelBody.innerHTML = "<tr><td colspan='2'>No drinks yet.</td></tr>";
      return;
    }
    snap.forEach(doc => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${doc.data().name}</td>
        <td>
          <button onclick="deleteWheelItem('${doc.id}')">Delete</button>
        </td>
      `;
      wheelBody.appendChild(row);
    });
  });
}

window.deleteWheelItem = function(id) {
  db.collection("WheelNames").doc(id).delete();
  showMessage("Drink removed!", "success", "wheelStatusMessage");
  loadWheel();
};

addWheelBtn.onclick = () => {
  const drinkName = document.getElementById("wheelDrinkName").value;
  if (!drinkName) {
    showMessage("Please enter a drink name", "error", "wheelStatusMessage");
    return;
  }
  db.collection("WheelNames").add({
    name: drinkName
  }).then(() => {
    showMessage("Drink added to wheel!", "success", "wheelStatusMessage");
    document.getElementById("wheelDrinkName").value = "";
    loadWheel();
  });
};

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  document.getElementById("monthYear").textContent = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  
  let calendarHTML = "";
  
  // Previous month days
  for (let i = firstDay - 1; i >= 0; i--) {
    calendarHTML += `<td class="other-month">${daysInPrevMonth - i}</td>`;
  }
  
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarHTML += `<td>${i}</td>`;
  }
  
  // Next month days
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  for (let i = 1; i <= totalCells - firstDay - daysInMonth; i++) {
    calendarHTML += `<td class="other-month">${i}</td>`;
  }
  
  let rows = "";
  for (let i = 0; i < calendarHTML.length; i += 7 * 40) {
    let weekCells = "";
    for (let j = 0; j < 7 && (i + j * 40) < calendarHTML.length; j++) {
      const startIdx = calendarHTML.indexOf("<td", i + j * 40);
      const endIdx = calendarHTML.indexOf("</td>", startIdx) + 5;
      weekCells += calendarHTML.substring(startIdx, endIdx);
    }
    if (weekCells) rows += `<tr>${weekCells}</tr>`;
  }
  
  document.getElementById("calendarBody").innerHTML = rows;
  loadBookings();
}

window.prevMonth = function() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
};

window.nextMonth = function() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
};

function loadBookings() {
  const bookingsBody = document.getElementById("bookingsBody");
  bookingsBody.innerHTML = "";
  
  db.collection("Bookings").orderBy("date", "desc").get().then(snap => {
    if (snap.empty) {
      bookingsBody.innerHTML = "<tr><td colspan='4'>No bookings yet.</td></tr>";
      return;
    }
    snap.forEach(doc => {
      const d = doc.data();
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${d.name}</td>
        <td>${d.date}</td>
        <td>${d.type || 'Visit'}</td>
        <td>
          <button onclick="deleteBooking('${doc.id}')">Delete</button>
        </td>
      `;
      bookingsBody.appendChild(row);
    });
  });
}

window.deleteBooking = function(id) {
  db.collection("Bookings").doc(id).delete();
  loadBookings();
};

window.loadTrending = function() {
  const container = document.getElementById("trendingContainer");
  container.innerHTML = "";
  
  db.collection("Orders").get().then(snap => {
    const salesMap = {};
    
    snap.forEach(doc => {
      const productId = doc.data().product_id;
      salesMap[productId] = (salesMap[productId] || 0) + 1;
    });
    
    // Get product details and sort by sales
    db.collection("Products").get().then(prodSnap => {
      const trending = [];
      prodSnap.forEach(doc => {
        const sales = salesMap[doc.data().product_id] || 0;
        if (sales > 0) {
          trending.push({
            name: doc.data().product_name,
            sales: sales
          });
        }
      });
      
      trending.sort((a, b) => b.sales - a.sales).slice(0, 10).forEach(item => {
        const maxSales = trending[0]?.sales || 1;
        const percentage = (item.sales / maxSales) * 100;
        
        const div = document.createElement("div");
        div.className = "trending-item";
        div.innerHTML = `
          <span class="trending-name">${item.name}</span>
          <div class="trending-bar" style="width: ${percentage}%">
            <span class="trending-bar-text">${item.sales}</span>
          </div>
          <span class="trending-sales">${item.sales} sales</span>
        `;
        container.appendChild(div);
      });
      
      if (trending.length === 0) {
        container.innerHTML = "<p>No sales data yet.</p>";
      }
    });
  });
};

loadWheel();
loadMenu();
renderCalendar();
