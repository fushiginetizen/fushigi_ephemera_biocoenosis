let myChart;
let globalEvents =[];
let currentViewStart = null;
let currentViewEnd = null;

// 1. CUSTOM PLUGIN: Draw the Zero Line
const zeroLinePlugin = {
    id: 'zeroLine',
    beforeDraw: (chart) => {
        const ctx = chart.ctx;
        const yAxis = chart.scales.y;
        const zeroPixel = yAxis.getPixelForValue(0);

        // Only draw if 0 is currently visible on the Y axis
        if (zeroPixel >= yAxis.top && zeroPixel <= yAxis.bottom) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(chart.chartArea.left, zeroPixel);
            ctx.lineTo(chart.chartArea.right, zeroPixel);
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)'; // Red semi-transparent line
            ctx.setLineDash([5, 5]); // Make it dashed
            ctx.stroke();
            ctx.restore();
        }
    }
};

// 2. MAIN ENGINE
async function buildDashboard() {
    try {
        const oilResponse = await fetch('../../../backend/datasets/dasein/CrdOilPrBrl_WTI_USAEIA.json');
        const oilJson = await oilResponse.json();

        const eventsResponse = await fetch('../../../backend/datasets/dasein/dasein_clinamen.json');
        const eventsJson = await eventsResponse.json();
        globalEvents = eventsJson.events;

        const chartData = oilJson.values.map(d => ({
            x: d.date.replace(/\./g, '-') + 'T00:00:00', 
            y: d.value
        }));

        // Set initial view state to "All Time"
        currentViewStart = new Date(chartData[0].x).getTime();
        currentViewEnd = new Date(chartData[chartData.length - 1].x).getTime();

        const chartConfig = {
            type: 'line',
            data: {
                datasets:[{
                    label: 'WTI Crude Oil',
                    data: chartData,
                    borderColor: 'black',
                    backgroundColor: 'black',
                    pointRadius: 0, 
                    pointHitRadius: 5, 
                    borderWidth: 1.5,
                    segment: {
                        borderDash: ctx => {
                            if (!ctx.p0 || !ctx.p1) return undefined;
                            const diffDays = (ctx.p1.parsed.x - ctx.p0.parsed.x) / (1000 * 60 * 60 * 24);
                            return diffDays > 5 ? [5, 5] : undefined; 
                        },
                        borderColor: ctx => {
                            if (!ctx.p0 || !ctx.p1) return 'black';
                            const diffDays = (ctx.p1.parsed.x - ctx.p0.parsed.x) / (1000 * 60 * 60 * 24);
                            return diffDays > 5 ? 'rgba(0,0,0,0.2)' : 'black';
                        }
                    }
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'nearest', intersect: false },
                layout: { padding: { top: 20 } },
                scales: {
                    y: { display: false }, // Y axis hidden, but math still works for the zero-line!
                    x: {
                        type: 'time',
                        time: { unit: 'month', tooltipFormat: 'yyyy-MM-dd' },
                        grid: { color: 'rgba(0,0,0,0.05)' },
                        min: currentViewStart,
                        max: currentViewEnd
                    }
                },
                plugins: { legend: { display: false } },
                animation: {
                    // Trigger event rendering AFTER the chart finishes sliding/zooming
                    onComplete: () => renderEvents() 
                }
            },
            plugins: [zeroLinePlugin] // Register our custom zero line
        };

        const ctx = document.getElementById('dataChart').getContext('2d');
        myChart = new Chart(ctx, chartConfig);

    } catch (error) {
        console.error("Failed to load dashboard data: ", error);
        document.getElementById('event-title').innerText = "Error Loading Data";
        document.getElementById('event-desc').innerText = "Please ensure JSON files are accessible via a local web server.";
    }
}

// 3. EVENT RENDERING (With Lazy Loading!)
function renderEvents() {
    const container = document.getElementById('events-wrapper');
    container.innerHTML = ''; // Clear old circles
    
    const xAxis = myChart.scales.x;
    const pixelOccupancy = {}; 

    globalEvents.forEach(event => {
        const eventTimestamp = new Date(event.date.replace(/\./g, '-') + 'T00:00:00').getTime();
        
        // LAZY LOADING: If the event is not in the current time window, skip it entirely!
        if (eventTimestamp < currentViewStart || eventTimestamp > currentViewEnd) return;

        const xPixel = xAxis.getPixelForValue(eventTimestamp);
        
        const circle = document.createElement('div');
        circle.className = 'event-circle';
        circle.style.backgroundColor = event.color;
        circle.innerHTML = event.symbol;
        
        const pixelKey = Math.round(xPixel); 
        let currentStackCount = pixelOccupancy[pixelKey] || 0;
        pixelOccupancy[pixelKey] = currentStackCount + 1;

        circle.style.left = xPixel + 'px';
        circle.style.top = (10 + (currentStackCount * 32)) + 'px';

        circle.onclick = function() {
            document.querySelectorAll('.event-circle').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('event-title').innerText = event.title;
            document.getElementById('event-desc').innerText = event.description;
        };

        container.appendChild(circle);
    });
}

// 4. VIEWPORT NAVIGATION LOGIC
function setView(viewType) {
    const now = new Date('2026-03-09T00:00:00').getTime(); // Faking "Today" based on your data end

    if (viewType === 'all') {
        currentViewStart = myChart.data.datasets[0].data[0].x; // First data point ever
        currentViewEnd = now;
    } else if (viewType === '2025') {
        currentViewStart = new Date('2025-01-01T00:00:00').getTime();
        currentViewEnd = now;
    } else if (viewType === '90days') {
        currentViewStart = now - (90 * 24 * 60 * 60 * 1000); // 90 days ago
        currentViewEnd = now;
    }

    myChart.options.scales.x.min = currentViewStart;
    myChart.options.scales.x.max = currentViewEnd;
    myChart.update(); // Triggers the slide animation and re-renders events!
}

function panTime(direction) {
    // Calculate the current window size
    const windowSize = currentViewEnd - currentViewStart;
    
    // Shift by 50% of the window size
    const shiftAmount = (windowSize / 2) * direction;
    
    currentViewStart += shiftAmount;
    currentViewEnd += shiftAmount;

    myChart.options.scales.x.min = currentViewStart;
    myChart.options.scales.x.max = currentViewEnd;
    myChart.update();
}

// Boot up
buildDashboard();