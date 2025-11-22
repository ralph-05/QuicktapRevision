let currentLoyaltyCard = null;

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
      menuList.appendChild(item);
    });
  });
}

window.submitBooking = function() {
  const name = document.getElementById("custName").value;
  const date = document.getElementById("custDate").value;
  const type = document.getElementById("bookType").value;
  
  if (!name || !date) {
    showBookingMessage("Please fill in all fields", "error");
    return;
  }
  
  db.collection("Bookings").add({
    name: name,
    date: date,
    type: type,
    timestamp: new Date()
  }).then(() => {
    showBookingMessage("Booking submitted successfully!", "success");
    document.getElementById("custName").value = "";
    document.getElementById("custDate").value = "";
    document.getElementById("preorderItems").value = "";
  });
};

window.generateLoyaltyCard = function() {
  const cardId = "CARD-" + Math.random().toString(36).substr(2, 9).toUpperCase();
  document.getElementById("loyaltyCardId").value = cardId;
  currentLoyaltyCard = cardId;
  
  db.collection("LoyaltyCards").doc(cardId).set({
    points: 0,
    createdAt: new Date()
  });
  
  showBookingMessage("Loyalty card generated!", "success");
};

window.viewLoyaltyHistory = function() {
  const cardId = document.getElementById("loyaltyCardId").value;
  if (!cardId) {
    showBookingMessage("Please enter or generate a card ID", "error");
    return;
  }
  
  db.collection("Orders").where("customer_id", "==", cardId).get().then(snap => {
    const table = document.getElementById("loyaltyTable");
    const body = document.getElementById("loyaltyBody");
    body.innerHTML = "";
    
    let totalPoints = 0;
    snap.forEach(doc => {
      const d = doc.data();
      const points = Math.floor((d.quantity || 1) * 10);
      totalPoints += points;
      
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${d.timestamp?.toDate?.().toLocaleDateString?.() || 'N/A'}</td>
        <td>Product #${d.product_id}</td>
        <td>${points} pts</td>
      `;
      body.appendChild(row);
    });
    
    document.getElementById("pointsDisplay").textContent = totalPoints + " Points";
    table.style.display = 'table';
  });
};

function showPage(pg) {
  document.querySelectorAll('.page').forEach(p => p.style.display='none');
  document.getElementById(pg).style.display='block';
  if (pg === 'wheel') initWheel();
}

function showBookingMessage(msg, type) {
  const container = document.getElementById("bookStatusMessage");
  container.innerHTML = `<div class="${type}">${msg}</div>`;
  setTimeout(() => container.innerHTML = "", 2500);
}

let wheelDrinks = [];
let isSpinning = false;

function initWheel() {
  if (wheelDrinks.length > 0) return;
  
  db.collection("WheelNames").get().then(snap => {
    wheelDrinks = [];
    snap.forEach(doc => {
      wheelDrinks.push(doc.data().name);
    });
    drawWheel();
  });
}

function drawWheel() {
  const canvas = document.getElementById("wheelCanvas");
  const ctx = canvas.getContext("2d");
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = 140;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  if (wheelDrinks.length === 0) {
    ctx.fillStyle = "#ccc";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("No drinks available", centerX, centerY);
    return;
  }
  
  const sliceAngle = (Math.PI * 2) / wheelDrinks.length;
  const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", "#F7DC6F", "#BB8FCE", "#85C1E2"];
  
  wheelDrinks.forEach((drink, i) => {
    const startAngle = i * sliceAngle;
    const endAngle = (i + 1) * sliceAngle;
    
    // Draw slice
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw text
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(startAngle + sliceAngle / 2);
    ctx.textAlign = "right";
    ctx.font = "bold 12px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(drink, radius - 20, 5);
    ctx.restore();
  });
}

window.spinWheel = function() {
  if (isSpinning || wheelDrinks.length === 0) return;
  
  isSpinning = true;
  document.getElementById("spinBtn").disabled = true;
  document.getElementById("wheelResult").textContent = "Spinning...";
  
  const spins = Math.floor(Math.random() * 5) + 5;
  const randomSpin = Math.random() * 360;
  const totalSpin = spins * 360 + randomSpin;
  
  const canvas = document.getElementById("wheelCanvas");
  const startTime = Date.now();
  const duration = 3000;
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    const rotation = totalSpin * easeProgress;
    canvas.style.transform = `rotate(${rotation}deg)`;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      const winningIndex = Math.floor((wheelDrinks.length - (randomSpin / (360 / wheelDrinks.length))) % wheelDrinks.length);
      const winner = wheelDrinks[Math.max(0, winningIndex)];
      
      document.getElementById("wheelResult").textContent = `You won: ${winner}!`;
      isSpinning = false;
      document.getElementById("spinBtn").disabled = false;
    }
  }
  
  animate();
};

function loadWheel() {
  db.collection("WheelNames").get().then(snap => {
    let w = "";
    snap.forEach(doc => { w += doc.data().name + "<br>"; });
    document.getElementById("wheelList").innerHTML = w;
  });
}

loadMenu();
