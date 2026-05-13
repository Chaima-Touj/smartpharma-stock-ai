"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const colors = ["#315c4b", "#8ed6b0", "#e66b58", "#f4b860", "#6b8f7a", "#93a29a"];

export function ConsumptionChart({ data, dark = false }: { data: Array<{ day: string; sorties: number }>; dark?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={dark ? "rgba(255,255,255,0.12)" : "#e2e8f0"} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: dark ? "rgba(255,255,255,0.55)" : "#64748b" }} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} tick={{ fill: dark ? "rgba(255,255,255,0.55)" : "#64748b" }} />
        <Tooltip />
        <Bar dataKey="sorties" radius={[6, 6, 0, 0]} fill={dark ? "#8ed6b0" : "#315c4b"} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryChart({ data }: { data: Array<{ category: string; stock: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie data={data} dataKey="stock" nameKey="category" innerRadius={58} outerRadius={100} paddingAngle={3}>
          {data.map((_, index) => (
            <Cell key={index} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
