import { jsPDF } from 'jspdf';

export const exportSitrepPdf = ({ title = 'Aegis Disaster Situation Report', kpis = {}, alerts = [], recommendations = [] }) => {
  const doc = new jsPDF();
  doc.setFillColor(11, 18, 32);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(34, 211, 238);
  doc.setFontSize(18);
  doc.text('AEGIS EMERGENCY COMMAND CENTER', 14, 15);
  doc.setTextColor(229, 231, 235);
  doc.setFontSize(10);
  doc.text(`${title} | Generated: ${new Date().toLocaleString()}`, 14, 24);

  let y = 44;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.text('Operational KPIs', 14, y);
  y += 8;

  doc.setFontSize(10);
  const kpiEntries = [
    `Total Ambulances: ${kpis.totalAmbulances ?? 0} (Available: ${kpis.availableAmbulances ?? 0})`,
    `Total Hospitals: ${kpis.totalHospitals ?? 0} (Available Beds: ${kpis.availableBeds ?? 0} | ICU: ${kpis.icuBeds ?? 0})`,
    `High-Risk Zones: ${kpis.highRiskZones ?? 0} / ${kpis.totalZones ?? 0} (Avg Risk: ${kpis.avgRiskScore ?? 0}/100)`,
    `Active Alerts: ${kpis.activeAlerts ?? 0} | Evacuations in Progress: ${kpis.evacuationsInProgress ?? 0}`,
  ];
  kpiEntries.forEach((line) => {
    doc.text(`• ${line}`, 16, y);
    y += 7;
  });

  if (recommendations.length) {
    y += 6;
    doc.setFontSize(13);
    doc.text('AI Decision Recommendations', 14, y);
    y += 8;
    doc.setFontSize(10);
    recommendations.slice(0, 5).forEach((rec) => {
      const wrapped = doc.splitTextToSize(`• [${rec.priority?.toUpperCase()}] ${rec.title} — ${rec.rationale}`, 178);
      doc.text(wrapped, 16, y);
      y += wrapped.length * 5 + 2;
    });
  }

  if (alerts.length) {
    y += 6;
    doc.setFontSize(13);
    doc.text('Recent Emergency Alerts', 14, y);
    y += 8;
    doc.setFontSize(10);
    alerts.slice(0, 6).forEach((a) => {
      const wrapped = doc.splitTextToSize(`• [${a.severity?.toUpperCase()}] ${a.title}: ${a.message}`, 178);
      doc.text(wrapped, 16, y);
      y += wrapped.length * 5 + 2;
    });
  }

  doc.save(`aegis-sitrep-${Date.now()}.pdf`);
};
