protectPage();
setUserName();

function showTrialCountdown() {
  const trialBox = document.getElementById("trialCountdown");
  if (!trialBox) return;

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!user.trialEndsAt) {
    trialBox.textContent = "Trial period: Not available";
    return;
  }

  const end = new Date(user.trialEndsAt);
  const now = new Date();
  const diff = end - now;

  if (diff <= 0) {
    trialBox.textContent = "Trial expired. Please contact the system owner.";
    trialBox.classList.add("expired");
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  trialBox.textContent = `Trial remaining: ${days} day(s), ${hours} hour(s), ${minutes} minute(s)`;
}

showTrialCountdown();
setInterval(showTrialCountdown, 60000);

(async function loadDashboard() {
  try {
    const d = await api("/api/reports/dashboard");

    salesToday.textContent = money(d.totalSalesToday);
    expensesToday.textContent = money(d.totalExpensesToday);
    profitToday.textContent = money(d.estimatedProfitToday);
    totalProducts.textContent = d.totalProducts;

    lowStockList.innerHTML = d.lowStockProducts.length
      ? d.lowStockProducts
          .map(
            (p) =>
              `<p><b>${p.name}</b> — ${p.stockQuantity} left <span class="badge low">LOW</span></p>`,
          )
          .join("")
      : '<p class="muted">No low-stock products.</p>';

    recentSales.innerHTML =
      d.recentSales
        .map(
          (s) =>
            `<tr><td>${new Date(s.soldAt).toLocaleString()}</td><td>${s.productName}</td><td>${s.quantity}</td><td>${money(s.totalAmount)}</td><td>${money(s.profit)}</td></tr>`,
        )
        .join("") || '<tr><td colspan="5">No sales yet.</td></tr>';

    const max = Math.max(...d.monthlyChart.map((x) => x.total), 1);

    chart.innerHTML = d.monthlyChart
      .map(
        (x) =>
          `<div class="bar" title="Day ${x.day}: ${money(x.total)}" style="height:${(x.total / max) * 100}%"></div>`,
      )
      .join("");
  } catch (err) {
    alert(err.message);
  }
})();
