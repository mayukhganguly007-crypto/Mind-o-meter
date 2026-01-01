
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface SyncGaugeProps {
  value: number; // 0 to 100
}

const SyncGauge: React.FC<SyncGaugeProps> = ({ value }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 200;
    const height = 120;
    const radius = Math.min(width, height);
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg.append("g")
      .attr("transform", `translate(${width / 2}, ${height})`);

    const arc = d3.arc<any>()
      .innerRadius(60)
      .outerRadius(90)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    // Background
    g.append("path")
      .attr("d", arc)
      .attr("fill", "#1e293b");

    // Foreground
    const foregroundArc = d3.arc<any>()
      .innerRadius(60)
      .outerRadius(90)
      .startAngle(-Math.PI / 2)
      .endAngle((-Math.PI / 2) + (Math.PI * (value / 100)));

    const gradient = svg.append("defs")
      .append("linearGradient")
      .attr("id", "gauge-gradient")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "0%");

    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#6366f1");
    gradient.append("stop").attr("offset", "100%").attr("stop-color", "#a855f7");

    g.append("path")
      .attr("d", foregroundArc)
      .attr("fill", "url(#gauge-gradient)")
      .style("transition", "all 1s ease-in-out");

    // Value text
    g.append("text")
      .attr("text-anchor", "middle")
      .attr("y", -10)
      .attr("class", "fill-white text-3xl font-bold font-display")
      .text(`${Math.round(value)}%`);

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("y", 15)
      .attr("class", "fill-slate-400 text-xs uppercase tracking-widest")
      .text("SYNC INDEX");

  }, [value]);

  return <svg ref={svgRef} width="200" height="120" className="mx-auto" />;
};

export default SyncGauge;
