import React, { useState } from "react";
import { Pie } from "@visx/shape";
import { Group } from "@visx/group";
import { Text } from "@visx/text";

const countBy = (arr, key) => {
  const result = {};
  arr.forEach(item => {
    const val = item[key] || "N/A";
    result[val] = (result[val] || 0) + 1;
  });
  return result;
};

const COLORS = ["#4caf50", "#2196f3", "#ff9800", "#f44336", "#9c27b0", "#00bcd4", "#ffc107", "#795548"];

const Analytics = ({ students }) => {
  const classCounts = countBy(students, "class_name");
  const gradeCounts = countBy(students, "grade");

  const classData = Object.keys(classCounts).map((key, i) => ({
    label: key,
    value: classCounts[key],
    color: COLORS[i % COLORS.length]
  }));

  const gradeData = Object.keys(gradeCounts).map((key, i) => ({
    label: key,
    value: gradeCounts[key],
    color: COLORS[i % COLORS.length]
  }));

  const PieChart = ({ data, title }) => {
    const [hovered, setHovered] = useState(null);
    const width = 200;  
    const height = 300;
    const radius = Math.min(width, height) / 2 - 20;

    return (
      <div style={{ margin: "20px", textAlign: "center" }}>
        <h4>{title}</h4>
        <svg width={width} height={height}>
          <Group top={height / 2} left={width / 2}>
            <Pie
              data={data}
              pieValue={d => d.value}
              outerRadius={radius}
              cornerRadius={5}
            >
              {pie => pie.arcs.map((arc, i) => {
                const [centroidX, centroidY] = pie.path.centroid(arc);
                return (
                  <g
                    key={i}
                    onMouseEnter={() => setHovered(data[i])}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <path d={pie.path(arc)} fill={data[i].color} stroke="#fff" strokeWidth={2} />
                    {hovered === data[i] && (
                      <Text
                        x={centroidX}
                        y={centroidY}
                        fill="#000"
                        fontSize={12}
                        textAnchor="middle"
                        verticalAnchor="middle"
                      >
                        {`${data[i].label}: ${data[i].value}`}
                      </Text>
                    )}
                  </g>
                );
              })}
            </Pie>
          </Group>
        </svg>
        <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "5px", marginTop: "10px" }}>
          {data.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <span style={{ width: "12px", height: "12px", background: d.color, display: "inline-block" }}></span>
              <span>{title === "Class Population" ? `Standard: ${d.label}` : `Grade: ${d.label}`}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",   // <-- stack pies vertically
        alignItems: "center",      // center horizontally
        gap: "5 px"                // space between pies
      }}
    >
      <PieChart data={classData} title="Class Population" />
      <PieChart data={gradeData} title="Grade Distribution" />
    </div>
  );
}

export default Analytics;
