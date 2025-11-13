// Portfolio Array
let portfolio = [];

// DOM Elements
const stockForm = document.getElementById('stockForm');
const stockTableBody = document.querySelector('#stockTable tbody');
const totalInvestmentEl = document.getElementById('totalInvestment');
const currentValueEl = document.getElementById('currentValue');
const gainsLossesEl = document.getElementById('gainsLosses');
const portfolioChartEl = document.getElementById('portfolioChart').getContext('2d');

const addCSVBtn = document.getElementById('addCSV');
const exportCSVBtn = document.getElementById('exportCSV');
const resetPortfolioBtn = document.getElementById('resetPortfolio');
const csvFileInput = document.getElementById('csvFile');

let chart;

// Add Stock Form
stockForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('stockName').value.toUpperCase();
    const shares = parseFloat(document.getElementById('shares').value);
    const price = parseFloat(document.getElementById('price').value);
    portfolio.push({ name, shares, purchasePrice: price, currentPrice: price });
    stockForm.reset();
    renderPortfolio();
});

// Render Portfolio Table and Chart
function renderPortfolio() {
    stockTableBody.innerHTML = '';
    let totalInvestment = 0, currentValue = 0;

    portfolio.forEach((stock, index) => {
        stock.currentPrice = parseFloat((stock.purchasePrice * (0.95 + Math.random() * 0.1)).toFixed(2));
        const gainLoss = ((stock.currentPrice - stock.purchasePrice) * stock.shares).toFixed(2);

        totalInvestment += stock.purchasePrice * stock.shares;
        currentValue += stock.currentPrice * stock.shares;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${stock.name}</td>
            <td>${stock.shares}</td>
            <td>$${stock.purchasePrice}</td>
            <td>$${stock.currentPrice}</td>
            <td style="color:${gainLoss >= 0 ? 'green' : 'red'}">$${gainLoss}</td>
            <td><button class="delete-btn" onclick="deleteStock(${index})">Delete</button></td>
        `;
        stockTableBody.appendChild(row);
    });

    totalInvestmentEl.textContent = `$${totalInvestment.toFixed(2)}`;
    currentValueEl.textContent = `$${currentValue.toFixed(2)}`;
    gainsLossesEl.textContent = `$${(currentValue - totalInvestment).toFixed(2)}`;

    renderChart();
}

// Delete Stock
function deleteStock(index) {
    portfolio.splice(index, 1);
    renderPortfolio();
}

// Render Chart
function renderChart() {
    const labels = portfolio.map(s => s.name);
    const data = portfolio.map(s => s.currentPrice * s.shares);

    if (chart) chart.destroy();

    chart = new Chart(portfolioChartEl, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Stock Value',
                data: data,
                backgroundColor: labels.map(() => `#${Math.floor(Math.random() * 16777215).toString(16)}`)
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}


// CSV Upload
addCSVBtn.addEventListener('click', () => csvFileInput.click());

csvFileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        const lines = e.target.result.split('\n');
        lines.forEach(line => {
            const [name, shares, price] = line.split(',');
            if (name && shares && price) {
                portfolio.push({
                    name: name.toUpperCase(),
                    shares: parseFloat(shares),
                    purchasePrice: parseFloat(price),
                    currentPrice: parseFloat(price)
                });
            }
        });
        renderPortfolio();
    };
    reader.readAsText(file);
});

// Export CSV
exportCSVBtn.addEventListener('click', () => {
    let csvContent = "Stock,Shares,PurchasePrice\n";
    portfolio.forEach(s => {
        csvContent += `${s.name},${s.shares},${s.purchasePrice}\n`;
    });
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.csv';
    a.click();
    URL.revokeObjectURL(url);
});

// Reset Portfolio
resetPortfolioBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to reset the portfolio?")) {
        portfolio = [];
        renderPortfolio();
    }
});

// Initial render
renderPortfolio();
