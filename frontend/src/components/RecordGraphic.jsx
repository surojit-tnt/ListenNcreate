export default function RecordGraphic() {
  return (
    <div className="record-figure" role="img" aria-label="A fine-line illustration of a vinyl record">
      <svg className="record-svg" viewBox="0 0 240 240" fill="none" aria-hidden="true">
        <circle cx="120" cy="120" r="116" stroke="currentColor" strokeWidth=".75" strokeDasharray="2 4" opacity=".4" />
        <circle cx="120" cy="120" r="102" stroke="currentColor" strokeWidth=".75" opacity=".6" />
        <circle cx="120" cy="120" r="88" stroke="currentColor" strokeWidth=".5" opacity=".5" />
        <circle cx="120" cy="120" r="74" stroke="var(--brass)" strokeWidth=".75" strokeDasharray="8 6" opacity=".7" />
        <circle cx="120" cy="120" r="60" stroke="currentColor" strokeWidth=".5" opacity=".6" />
        <circle cx="120" cy="120" r="46" stroke="currentColor" strokeWidth=".75" opacity=".8" />
        <circle cx="120" cy="120" r="32" stroke="currentColor" strokeWidth=".5" opacity=".6" />
        <circle cx="120" cy="120" r="22" fill="var(--panel-raised)" stroke="var(--brass)" />
        <circle cx="120" cy="120" r="4" fill="var(--brass)" />
        <path d="M120 4v232M4 120h232M38 38l164 164M202 38 38 202" stroke="currentColor" strokeWidth=".5" strokeDasharray="3 5" opacity=".24" />
      </svg>
      <span className="record-tag record-tag--rpm">33⅓ RPM</span>
      <span className="record-tag record-tag--format">24-BIT / 96KHZ</span>
    </div>
  )
}

