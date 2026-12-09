/**
 * Analytics Module — Charts and statistics using vanilla JS Canvas
 */

const Analytics = (() => {
  async function init() {
    if (!API.isAuthenticated()) {
      window.location.href = 'login.html';
      return;
    }
    setupSidebar();
    setupUserInfo();
    await loadAnalytics();
  }

  async function loadAnalytics() {
    try {
      const data = await API.analytics.getData();
      renderRateCards(data);
      renderStatusChart(data.byStatus);
      renderMonthlyChart(data.byMonth);
      renderFunnelChart(data);
      renderSummaryTable(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
      showToast('error', 'Error', 'Failed to load analytics data.');
    }
  }

  function renderRateCards(data) {
    const container = document.getElementById('rateCards');
    if (!container) return;

    container.innerHTML = `
      <div class="rate-card">
        <div class="rate-value">${data.total}</div>
        <div class="rate-label">Total Applications</div>
      </div>
      <div class="rate-card">
        <div class="rate-value">${data.interviewsReceived}</div>
        <div class="rate-label">Interviews Received</div>
      </div>
      <div class="rate-card">
        <div class="rate-value">${data.offers}</div>
        <div class="rate-label">Offers Received</div>
      </div>
      <div class="rate-card">
        <div class="rate-value">${data.rejections}</div>
        <div class="rate-label">Rejections</div>
      </div>
      <div class="rate-card">
        <div class="rate-value">${data.appToInterview}%</div>
        <div class="rate-label">App → Interview Rate</div>
      </div>
      <div class="rate-card">
        <div class="rate-value">${data.interviewToOffer}%</div>
        <div class="rate-label">Interview → Offer Rate</div>
      </div>
    `;
  }

  // --- Donut Chart: Applications by Status ---
  function renderStatusChart(byStatus) {
    const canvas = document.getElementById('statusChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = Math.min(canvas.parentElement.clientWidth - 32, 320);

    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const centerX = size / 2;
    const centerY = size / 2;
    const outerRadius = size / 2 - 20;
    const innerRadius = outerRadius * 0.6;

    const colors = {
      applied: '#3b82f6',
      review: '#f59e0b',
      interview: '#8b5cf6',
      offer: '#10b981',
      rejected: '#ef4444',
      saved: '#64748b',
    };

    const labels = {
      applied: 'Applied',
      review: 'In Review',
      interview: 'Interview',
      offer: 'Offer',
      rejected: 'Rejected',
      saved: 'Saved',
    };

    const total = Object.values(byStatus).reduce((sum, val) => sum + val, 0);
    if (total === 0) {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
      ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2, true);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No data', centerX, centerY);
      return;
    }

    let startAngle = -Math.PI / 2;
    const entries = Object.entries(byStatus).filter(([, v]) => v > 0);

    entries.forEach(([key, value]) => {
      const sliceAngle = (value / total) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = colors[key] || '#64748b';
      ctx.fill();

      startAngle = endAngle;
    });

    // Center text
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, centerX, centerY - 8);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText('Total', centerX, centerY + 14);

    // Legend
    const legendContainer = document.getElementById('statusLegend');
    if (legendContainer) {
      legendContainer.innerHTML = entries.map(([key, value]) => `
        <div class="legend-item" style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <span style="width:10px;height:10px;border-radius:50%;background:${colors[key]};flex-shrink:0;"></span>
          <span style="font-size:0.8125rem;color:var(--clr-text-secondary);flex:1;">${labels[key]}</span>
          <span style="font-size:0.8125rem;font-weight:600;color:var(--clr-text-primary);">${value}</span>
          <span style="font-size:0.75rem;color:var(--clr-text-muted);">${((value / total) * 100).toFixed(0)}%</span>
        </div>
      `).join('');
    }
  }

  // --- Bar Chart: Applications by Month ---
  function renderMonthlyChart(byMonth) {
    const canvas = document.getElementById('monthlyChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement.clientWidth - 32;
    const height = 260;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);

    const entries = Object.entries(byMonth);
    if (entries.length === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No data available', width / 2, height / 2);
      return;
    }

    const maxVal = Math.max(...entries.map(([, v]) => v), 1);
    const padding = { top: 20, right: 20, bottom: 40, left: 40 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const barWidth = Math.min(chartW / entries.length * 0.6, 50);
    const gap = chartW / entries.length;

    // Grid lines
    const gridLines = 5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      const label = Math.round(maxVal - (maxVal / gridLines) * i);
      ctx.fillStyle = '#64748b';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(label, padding.left - 8, y + 4);
    }

    // Bars
    entries.forEach(([month, count], i) => {
      const x = padding.left + gap * i + (gap - barWidth) / 2;
      const barH = (count / maxVal) * chartH;
      const y = padding.top + chartH - barH;

      // Gradient bar
      const gradient = ctx.createLinearGradient(x, y, x, y + barH);
      gradient.addColorStop(0, '#818cf8');
      gradient.addColorStop(1, '#6366f1');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, [4, 4, 0, 0]);
      ctx.fill();

      // Value on top
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(count, x + barWidth / 2, y - 6);

      // Month label
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(month, x + barWidth / 2, height - padding.bottom + 16);
    });
  }

  // --- Funnel Chart ---
  function renderFunnelChart(data) {
    const canvas = document.getElementById('funnelChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement.clientWidth - 32;
    const height = 260;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);

    const stages = [
      { label: 'Applied', value: data.total, color: '#3b82f6' },
      { label: 'In Review', value: data.byStatus.review + data.byStatus.interview + data.byStatus.offer, color: '#f59e0b' },
      { label: 'Interview', value: data.interviewsReceived, color: '#8b5cf6' },
      { label: 'Offer', value: data.offers, color: '#10b981' },
    ];

    const maxVal = Math.max(...stages.map(s => s.value), 1);
    const stageHeight = (height - 40) / stages.length;
    const maxBarWidth = width - 120;

    stages.forEach((stage, i) => {
      const barW = Math.max((stage.value / maxVal) * maxBarWidth, 20);
      const x = (width - barW) / 2;
      const y = 20 + i * stageHeight;
      const h = stageHeight - 8;

      ctx.fillStyle = stage.color + '33';
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, 6);
      ctx.fill();

      ctx.fillStyle = stage.color;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, 6);
      ctx.globalAlpha = 0.3;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Border
      ctx.strokeStyle = stage.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, 6);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#f1f5f9';
      ctx.font = '13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${stage.label}: ${stage.value}`, width / 2, y + h / 2 + 5);
    });
  }

  // --- Summary table ---
  function renderSummaryTable(data) {
    const container = document.getElementById('summaryTable');
    if (!container) return;

    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Metric</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Total Applications</td><td><strong>${data.total}</strong></td></tr>
          <tr><td>Interviews Received</td><td><strong>${data.interviewsReceived}</strong></td></tr>
          <tr><td>Offers Received</td><td><strong>${data.offers}</strong></td></tr>
          <tr><td>Rejections</td><td><strong>${data.rejections}</strong></td></tr>
          <tr><td>Application → Interview Rate</td><td><strong>${data.appToInterview}%</strong></td></tr>
          <tr><td>Interview → Offer Rate</td><td><strong>${data.interviewToOffer}%</strong></td></tr>
          <tr><td>Currently In Review</td><td><strong>${data.byStatus.review}</strong></td></tr>
          <tr><td>Active Interviews</td><td><strong>${data.byStatus.interview}</strong></td></tr>
        </tbody>
      </table>
    `;
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Analytics.init);
