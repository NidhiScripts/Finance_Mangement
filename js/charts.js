// js/charts.js

// CSS variables access for charts
const style = getComputedStyle(document.body);
const chartColors = {
    primary: style.getPropertyValue('--primary-color').trim() || '#6366f1',
    secondary: style.getPropertyValue('--secondary-color').trim() || '#a855f7',
    success: style.getPropertyValue('--success-color').trim() || '#10b981',
    danger: style.getPropertyValue('--danger-color').trim() || '#ef4444',
    warning: style.getPropertyValue('--warning-color').trim() || '#f59e0b',
    textMain: style.getPropertyValue('--text-main').trim() || '#f8fafc',
    textMuted: style.getPropertyValue('--text-muted').trim() || '#94a3b8',
    surface: style.getPropertyValue('--surface-medium').trim() || 'rgba(255,255,255,0.05)',
    gridLine: style.getPropertyValue('--glass-border').trim() || 'rgba(255,255,255,0.08)'
};

// Global Chart Defaults
Chart.defaults.color = chartColors.textMuted;
Chart.defaults.font.family = "'Outfit', sans-serif";

let spendingChartInstance = null;
let distributionChartInstance = null;

const initCharts = () => {
    renderSpendingChart();
    renderDistributionChart();
};

const renderSpendingChart = () => {
    const ctx = document.getElementById('spendingChart').getContext('2d');
    const patternData = StorageService.getSpendingPatterns();
    
    if (spendingChartInstance) {
        spendingChartInstance.destroy();
    }

    // Create Gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    spendingChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: patternData.labels,
            datasets: [{
                label: 'Daily Expenses',
                data: patternData.data,
                borderColor: chartColors.primary,
                backgroundColor: gradient,
                borderWidth: 2,
                pointBackgroundColor: chartColors.secondary,
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: chartColors.secondary,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(13, 15, 26, 0.9)',
                    titleColor: chartColors.textMain,
                    bodyColor: chartColors.textMuted,
                    borderColor: chartColors.gridLine,
                    borderWidth: 1,
                    padding: 10,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            },
            interaction: { mode: 'nearest', axis: 'x', intersect: false },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { maxTicksLimit: 10 }
                },
                y: {
                    grid: { color: chartColors.gridLine, drawBorder: false },
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value;
                        }
                    }
                }
            }
        }
    });
};

const renderDistributionChart = () => {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    const categoryData = StorageService.getExpensesByCategory();
    
    if (distributionChartInstance) {
        distributionChartInstance.destroy();
    }

    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);

    // If no data
    if (data.length === 0) {
        labels.push('No Expenses');
        data.push(1); // placeholder to draw empty doughnut
    }

    // Dynamic colors based on standard predefined palette
    const bgColors = labels[0] === 'No Expenses' ? [chartColors.surface] : [
        chartColors.primary,
        chartColors.secondary,
        chartColors.success,
        chartColors.danger,
        chartColors.warning,
        '#3b82f6', // blue
        '#ec4899', // pink
        '#14b8a6'  // teal
    ];

    distributionChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: bgColors,
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        color: chartColors.textMuted,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    enabled: labels[0] !== 'No Expenses',
                    backgroundColor: 'rgba(13, 15, 26, 0.9)',
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100) + '%';
                            
                            label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
                            return `${label} (${percentage})`;
                        }
                    }
                }
            }
        }
    });
};

// Listen for updates to redraw
document.addEventListener('transactionsUpdated', () => {
    renderSpendingChart();
    renderDistributionChart();
});

// Initialize on load
document.addEventListener('DOMContentLoaded', initCharts);
