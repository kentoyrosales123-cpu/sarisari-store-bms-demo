const Product = require("../models/Product");
const Sale = require("../models/Sale");
const Expense = require("../models/Expense");
const ExcelJS = require("exceljs");

const rangeFromQuery = (query) => {
  const now = new Date();
  const year = Number(query.year) || now.getFullYear();
  const month = query.month ? Number(query.month) - 1 : now.getMonth();
  const start = query.day
    ? new Date(year, month, Number(query.day), 0, 0, 0, 0)
    : new Date(year, month, 1, 0, 0, 0, 0);
  const end = query.day
    ? new Date(year, month, Number(query.day), 23, 59, 59, 999)
    : new Date(year, month + 1, 0, 23, 59, 59, 999);
  return { start, end, year, month };
};

const sum = (items, key) =>
  items.reduce((acc, item) => acc + Number(item[key] || 0), 0);

exports.dashboard = async (req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  );
  const monthEnd = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );

  const [
    todaySales,
    todayExpenses,
    products,
    lowStockProducts,
    recentSales,
    monthlySales,
  ] = await Promise.all([
    Sale.find({
      user: req.user._id,
      soldAt: { $gte: todayStart, $lte: todayEnd },
    }),
    Expense.find({
      user: req.user._id,
      date: { $gte: todayStart, $lte: todayEnd },
    }),
    Product.find({ user: req.user._id }),
    Product.find({
      user: req.user._id,
      $expr: { $lte: ["$stockQuantity", "$lowStockLimit"] },
    }).limit(10),
    Sale.find({ user: req.user._id }).sort({ soldAt: -1 }).limit(8),
    Sale.find({
      user: req.user._id,
      soldAt: { $gte: monthStart, $lte: monthEnd },
    }),
  ]);

  const chart = Array.from({ length: monthEnd.getDate() }, (_, i) => ({
    day: i + 1,
    total: 0,
  }));
  monthlySales.forEach((s) => {
    chart[new Date(s.soldAt).getDate() - 1].total += s.totalAmount;
  });

  res.json({
    totalSalesToday: sum(todaySales, "totalAmount"),
    totalExpensesToday: sum(todayExpenses, "amount"),
    estimatedProfitToday:
      sum(todaySales, "profit") - sum(todayExpenses, "amount"),
    totalProducts: products.length,
    lowStockProducts,
    recentSales,
    monthlyChart: chart,
  });
};

exports.daily = async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  const sales = await Sale.find({
    user: req.user._id,
    soldAt: { $gte: start, $lte: end },
  }).sort({ soldAt: -1 });
  const expenses = await Expense.find({
    user: req.user._id,
    date: { $gte: start, $lte: end },
  }).sort({ date: -1 });
  res.json({
    sales,
    expenses,
    totalSales: sum(sales, "totalAmount"),
    totalExpenses: sum(expenses, "amount"),
    profit: sum(sales, "profit") - sum(expenses, "amount"),
  });
};

exports.monthly = async (req, res) => {
  const { start, end } = rangeFromQuery(req.query);
  const sales = await Sale.find({
    user: req.user._id,
    soldAt: { $gte: start, $lte: end },
  }).sort({ soldAt: -1 });
  const expenses = await Expense.find({
    user: req.user._id,
    date: { $gte: start, $lte: end },
  }).sort({ date: -1 });
  res.json({
    sales,
    expenses,
    totalSales: sum(sales, "totalAmount"),
    totalExpenses: sum(expenses, "amount"),
    profit: sum(sales, "profit") - sum(expenses, "amount"),
  });
};

exports.exportCsv = async (req, res) => {
  const { start, end } = rangeFromQuery(req.query);
  const sales = await Sale.find({
    user: req.user._id,
    soldAt: { $gte: start, $lte: end },
  }).sort({ soldAt: -1 });
  const expenses = await Expense.find({
    user: req.user._id,
    date: { $gte: start, $lte: end },
  }).sort({ date: -1 });
  let csv = "TYPE,DATE,NAME/CATEGORY,QUANTITY,AMOUNT,PROFIT,NOTES\n";
  sales.forEach((s) => {
    csv += `SALE,"${s.soldAt.toISOString()}","${s.productName}",${s.quantity},${s.totalAmount},${s.profit},""\n`;
  });
  expenses.forEach((e) => {
    csv += `EXPENSE,"${e.date.toISOString()}","${e.title} - ${e.category}",,${e.amount},-${e.amount},"${e.notes || ""}"\n`;
  });
  res.header("Content-Type", "text/csv");
  res.attachment("sari-sari-store-report.csv");
  res.send(csv);
};

exports.exportExcelReport = async (req, res) => {
  try {
    const { month } = req.query;

    const start = new Date(month + "-01");
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const sales = await Sale.find({
      user: req.user._id,
      createdAt: { $gte: start, $lt: end },
    }).populate("product");

    const expenses = await Expense.find({
      user: req.user._id,
      date: { $gte: start, $lt: end },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Monthly Report");

    sheet.mergeCells("A1:F1");
    sheet.getCell("A1").value = "SARI-SARI STORE BMS";
    sheet.getCell("A1").font = { size: 18, bold: true };
    sheet.getCell("A1").alignment = { horizontal: "center" };

    sheet.mergeCells("A2:F2");
    sheet.getCell("A2").value = `Monthly Report - ${month}`;
    sheet.getCell("A2").alignment = { horizontal: "center" };

    sheet.addRow([]);

    sheet.addRow(["SALES REPORT"]);
    sheet.addRow([
      "Date",
      "Product",
      "Quantity",
      "Selling Price",
      "Total Amount",
      "Profit",
    ]);

    sales.forEach((sale) => {
      sheet.addRow([
        sale.createdAt.toLocaleDateString(),
        sale.product?.name || "Deleted Product",
        sale.quantity,
        sale.sellingPrice,
        sale.totalAmount,
        sale.profit,
      ]);
    });

    sheet.addRow([]);
    sheet.addRow(["EXPENSE REPORT"]);
    sheet.addRow(["Date", "Title", "Category", "Amount", "Notes"]);

    expenses.forEach((exp) => {
      sheet.addRow([
        exp.date.toLocaleDateString(),
        exp.title,
        exp.category,
        exp.amount,
        exp.notes || "",
      ]);
    });

    sheet.columns.forEach((col) => {
      col.width = 20;
    });

    sheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };

        if (
          rowNumber === 5 ||
          row.values.includes("Date") ||
          row.values.includes("SALES REPORT") ||
          row.values.includes("EXPENSE REPORT")
        ) {
          cell.font = { bold: true };
          cell.alignment = { horizontal: "center" };
        }
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=sari-sari-report-${month}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: "Excel export failed." });
  }
};
