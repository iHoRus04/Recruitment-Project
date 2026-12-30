import { useState } from "react";
import { Tooltip } from "antd";

const SEGMENTS = [
  { key: "open", label: "Đang tuyển", color: "#2444F2", filter: "open" },
  { key: "expiring", label: "Sắp hết hạn", color: "#F59E0B", filter: "open" },
  { key: "expired", label: "Hết hạn", color: "#71717A", filter: "all" },
  { key: "closed", label: "Đã đóng", color: "#EF4444", filter: "closed" },
];

function JobsSummaryDonut({ counts, onSelectFilter }) {
  const [hoveredKey, setHoveredKey] = useState(null);
  const total = counts.total || 0;

  const size = 186;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const activeSegments = SEGMENTS.filter((seg) => (counts[seg.key] || 0) > 0);
  const gapLength = activeSegments.length > 1 ? 6 : 0;

  const { arcs } = activeSegments.reduce(
    (acc, seg) => {
      const value = counts[seg.key] || 0;
      const rawLength = total > 0 ? (value / total) * circumference : 0;
      const visibleLength = Math.max(0, rawLength - gapLength);
      acc.arcs.push({
        ...seg,
        value,
        percent: total > 0 ? Math.round((value / total) * 100) : 0,
        dashArray: `${visibleLength} ${circumference - visibleLength}`,
        dashOffset: -acc.offset,
      });
      acc.offset += rawLength;
      return acc;
    },
    { arcs: [], offset: 0 },
  );

  const summaryText = `Tổng ${total} tin tuyển dụng: ${counts.open} đang tuyển, ${counts.expiring} sắp hết hạn, ${counts.expired} đã hết hạn, ${counts.closed} đã đóng.`;

  return (
    <div className="donut-widget">
      <div className="donut-widget__chart" role="img" aria-label={summaryText}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EFEFEB"
            strokeWidth={strokeWidth}
          />
          {arcs.map((arc) => {
            const isHovered = hoveredKey === arc.key;
            return (
              <Tooltip
                key={arc.key}
                title={`${arc.label}: ${arc.value} tin (${arc.percent}%)`}
              >
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={arc.dashArray}
                  strokeDashoffset={arc.dashOffset}
                  strokeLinecap="round"
                  style={{
                    cursor: onSelectFilter ? "pointer" : "default",
                    transition: "stroke-width 160ms ease, opacity 160ms ease",
                    opacity: hoveredKey && !isHovered ? 0.45 : 1,
                  }}
                  onMouseEnter={() => setHoveredKey(arc.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => onSelectFilter?.(arc.filter)}
                />
              </Tooltip>
            );
          })}
        </svg>

        <div className="donut-widget__center">
          <strong className="tabular-nums">{total}</strong>
          <span>Tổng tin tuyển</span>
        </div>
      </div>

      <div className="donut-widget__legend">
        {SEGMENTS.map((seg) => {
          const val = counts[seg.key] || 0;
          return (
            <button
              key={seg.key}
              type="button"
              className="donut-widget__legend-item"
              onMouseEnter={() => setHoveredKey(seg.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onClick={() => onSelectFilter?.(seg.filter)}
              style={{
                cursor: "pointer",
                textAlign: "left",
                borderColor: hoveredKey === seg.key ? "#D6D6D0" : undefined,
              }}
            >
              <span
                className="donut-widget__legend-bar"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <div>
                <div className="donut-widget__legend-value tabular-nums">
                  {val}
                </div>
                <div className="donut-widget__legend-label">{seg.label}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default JobsSummaryDonut;
