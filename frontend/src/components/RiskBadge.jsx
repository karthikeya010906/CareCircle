export default function RiskBadge({ score }) {
  if (score === null || score === undefined) return null
  
  let cls, label, icon
  if (score <= 2)      { cls = 'risk-low';      label = 'Low Risk';      icon = '✅' }
  else if (score <= 5) { cls = 'risk-medium';   label = 'Moderate';      icon = '⚠️' }
  else if (score <= 7) { cls = 'risk-high';     label = 'High Risk';     icon = '🔴' }
  else                 { cls = 'risk-critical'; label = 'Critical';      icon = '🚨' }

  return (
    <span className={`risk-badge ${cls}`}>
      {icon} {label} — Score {score}/10
    </span>
  )
}
