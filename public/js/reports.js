protectPage();
const now = new Date();
year.value = now.getFullYear();
month.value = now.getMonth() + 1;
async function loadReport() {
  const d = await api(
    `/api/reports/monthly?year=${year.value}&month=${month.value}`,
  );
  totalSales.textContent = money(d.totalSales);
  totalExpenses.textContent = money(d.totalExpenses);
  profit.textContent = money(d.profit);
  salesReport.innerHTML =
    d.sales
      .map(
        (s) =>
          `<tr><td>${new Date(s.soldAt).toLocaleString()}</td><td>${s.productName}</td><td>${s.quantity}</td><td>${money(s.totalAmount)}</td><td>${money(s.profit)}</td></tr>`,
      )
      .join("") || '<tr><td colspan="5">No sales.</td></tr>';
  expensesReport.innerHTML =
    d.expenses
      .map(
        (e) =>
          `<tr><td>${new Date(e.date).toLocaleDateString()}</td><td>${e.title}</td><td>${e.category}</td><td>${money(e.amount)}</td></tr>`,
      )
      .join("") || '<tr><td colspan="4">No expenses.</td></tr>';
}
reportForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loadReport();
});
function downloadCsv() {
  const t = localStorage.getItem("token");
  fetch(`/api/reports/export-xlsx?year=${year.value}&month=${month.value}`, {
    headers: { Authorization: `Bearer ${t}` },
  })
    .then((r) => r.blob())
    .then((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sari-sari-report-${year.value}-${month.value}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
}
loadReport();
