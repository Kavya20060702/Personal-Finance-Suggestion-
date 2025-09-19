let lastCalculatedRecord = null;

function calculate() {
  const income = parseFloat(document.getElementById("income").value);
  const savingsGoal = parseFloat(document.getElementById("savingsGoal").value);
  const groceries = parseFloat(document.getElementById("groceries").value);
  const rent = parseFloat(document.getElementById("rent").value);
  const transport = parseFloat(document.getElementById("transport").value);
  const extra = parseFloat(document.getElementById("extra").value);

  if ([income, savingsGoal, groceries, rent, transport, extra].some(isNaN)) {
    alert("⚠ Please fill all fields!");
    return;
  }

  const monthlyTarget = savingsGoal / 12;
  const totalExpense = groceries + rent + transport + extra;
  const savings = income - totalExpense;

  let message = `Recommended monthly saving target: ₹${monthlyTarget.toFixed(2)}<br>`;
  message += `Total Expenses: ₹${totalExpense.toFixed(2)}<br>`;
  message += `Savings this month: ₹${savings.toFixed(2)}<br>`;
  if (savings < monthlyTarget) {
    message += `<span style="color:red;">⚠ Below target! You overspent.</span>`;
  } else {
    message += `<span style="color:green;">✅ On track with your savings goal!</span>`;
  }
  document.getElementById("resultsText").innerHTML = message;

  // Pie chart
  const ctx = document.getElementById("chart").getContext("2d");
  if (window.expenseChart) window.expenseChart.destroy();
  window.expenseChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Groceries", "Rent", "Transport", "Extra", "Savings"],
      datasets: [{
        data: [groceries, rent, transport, extra, savings],
        backgroundColor: ["#FF6384","#36A2EB","#FFCE56","#FFA500","#4CAF50"]
      }]
    }
  });

  lastCalculatedRecord = {
    month: new Date().toLocaleString('default', { month: 'long' }),
    totalExpense,
    savings
  };
}

function saveMonth() {
  if (!lastCalculatedRecord) {
    alert("⚠ Please calculate before saving!");
    return;
  }
  let data = JSON.parse(localStorage.getItem("budgetData")) || {};
  data[lastCalculatedRecord.month] = lastCalculatedRecord;
  localStorage.setItem("budgetData", JSON.stringify(data));
  alert("✅ Month saved!");
  updateYearlyChart();
}

function updateYearlyChart() {
  let data = JSON.parse(localStorage.getItem("budgetData")) || {};
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const expenses = months.map(m => data[m]?.totalExpense || 0);
  const savings = months.map(m => data[m]?.savings || 0);

  const ctx = document.getElementById("yearlyChart").getContext("2d");
  if (window.yearlyChartObj) window.yearlyChartObj.destroy();
  window.yearlyChartObj = new Chart(ctx, {
    type: "bar",
    data: {
      labels: months,
      datasets: [
        { label: "Total Expense", data: expenses, backgroundColor: "#FF6384" },
        { label: "Savings", data: savings, backgroundColor: "#4CAF50" }
      ]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
}

function downloadPDF() {
  if (!lastCalculatedRecord) {
    alert("⚠ Please calculate first!");
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("SaveSmart - Monthly Budget Report", 10, 10);
  doc.text(`Month: ${lastCalculatedRecord.month}`, 10, 20);
  doc.text(`Total Expenses: ₹${lastCalculatedRecord.totalExpense.toFixed(2)}`, 10, 30);
  doc.text(`Savings: ₹${lastCalculatedRecord.savings.toFixed(2)}`, 10, 40);

  const canvas = document.getElementById("chart");
  const imgData = canvas.toDataURL("image/png");
  doc.addImage(imgData, "PNG", 10, 50, 180, 100);
  doc.save(`SaveSmart_Report_${lastCalculatedRecord.month}.pdf`);
}

function resetData() {
  localStorage.removeItem("budgetData");
  lastCalculatedRecord = null;

  document.getElementById("resultsText").innerHTML = "Enter details and click Calculate";
  document.querySelectorAll("input").forEach(i => i.value = "");

  if (window.expenseChart) {
    window.expenseChart.destroy();
    window.expenseChart = null;
  }

  if (window.yearlyChartObj) {
    window.yearlyChartObj.destroy();
    window.yearlyChartObj = null;
  }

  updateYearlyChart();
  alert("🗑 All data cleared!");
}

// Initialize yearly chart when page loads
window.onload = function() {
  updateYearlyChart();
};
