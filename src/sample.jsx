"use client";
import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

// Function to generate sine wave + noise
function generateData(numPoints) {
  return Array.from({ length: numPoints }, (_, i) => ({
    x: i,
    y: Math.sin(i * 0.02) + Math.random() * 0.2,
  }));
}

// Largest Triangle Three Buckets algorithm
function downsampleLTTB(data, threshold) {
  if (threshold >= data.length || threshold === 0) return data;

  const sampled = [];
  let bucketSize = (data.length - 2) / (threshold - 2);
  let a = 0; // First point always included
  sampled.push(data[a]);

  for (let i = 0; i < threshold - 2; i++) {
    let avgX = 0,
      avgY = 0;
    let avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    let avgRangeEnd = Math.floor((i + 2) * bucketSize) + 1;
    avgRangeEnd = avgRangeEnd < data.length ? avgRangeEnd : data.length;

    let avgRangeLength = avgRangeEnd - avgRangeStart;
    for (let j = avgRangeStart; j < avgRangeEnd; j++) {
      avgX += data[j].x;
      avgY += data[j].y;
    }
    avgX /= avgRangeLength;
    avgY /= avgRangeLength;

    let rangeOffs = Math.floor(i * bucketSize) + 1;
    let rangeTo = Math.floor((i + 1) * bucketSize) + 1;

    let pointAX = data[a].x;
    let pointAY = data[a].y;

    let maxArea = -1;
    let maxAreaPoint;
    let nextA;

    for (let j = rangeOffs; j < rangeTo; j++) {
      let area = Math.abs(
        (pointAX - avgX) * (data[j].y - pointAY) -
          (pointAX - data[j].x) * (avgY - pointAY)
      ) * 0.5;
      if (area > maxArea) {
        maxArea = area;
        maxAreaPoint = data[j];
        nextA = j;
      }
    }

    sampled.push(maxAreaPoint);
    a = nextA;
  }

  sampled.push(data[data.length - 1]);
  return sampled;
}

// Simple moving average smoothing
function smoothData(data, windowSize = 3) {
  return data.map((point, i) => {
    let start = Math.max(0, i - Math.floor(windowSize / 2));
    let end = Math.min(data.length, i + Math.floor(windowSize / 2) + 1);
    let subset = data.slice(start, end);
    let avgY = subset.reduce((sum, p) => sum + p.y, 0) / subset.length;
    return { x: point.x, y: avgY };
  });
}

export default function DownsampleChart() {
  const { originalData, downsampledData, smoothedData } = useMemo(() => {
    const original = generateData(2000);
    const downsampled = downsampleLTTB(original, 200); // Keep 10% of points
    const smoothed = smoothData(downsampled, 5);
    return { originalData: original, downsampledData: downsampled, smoothedData: smoothed };
  }, []);

  return (
    <LineChart width={1000} height={500} data={originalData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="x" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" data={originalData} dataKey="y" stroke="#8884d8" dot={false} name="Original" />
      <Line type="monotone" data={downsampledData} dataKey="y" stroke="#82ca9d" dot={true} name="Downsampled" />
      <Line type="monotone" data={smoothedData} dataKey="y" stroke="#ff7300" dot={true} name="Smoothed" />
    </LineChart>
  );
}
