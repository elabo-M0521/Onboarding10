"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

type Summary = { period: string; total: number };
type CategorySummary = { category: string; total: number };

const yen = (n: number) => `${n.toLocaleString()}円`;
const thisMonth = () => new Date().toISOString().slice(0, 7);

const PIE_COLORS = [
  "#2f6cb0",
  "#3f9f6f",
  "#cf9740",
  "#b0567f",
  "#6f63d0",
  "#3fa3a3",
  "#c85a49",
  "#8a8f97",
];

export default function SummaryPage() {
  const [daily, setDaily] = useState<Summary[]>([]);
  const [weekly, setWeekly] = useState<Summary[]>([]);
  const [monthly, setMonthly] = useState<Summary[]>([]);
  const [categorySum, setCategorySum] = useState<CategorySummary[]>([]);
  const [month, setMonth] = useState(thisMonth());

  const loadSummaries = async (m: string) => {
    setDaily(await (await fetch("/api/expenses/summary/daily")).json());
    setWeekly(await (await fetch("/api/expenses/summary/weekly")).json());
    setMonthly(await (await fetch("/api/expenses/summary/monthly")).json());
    setCategorySum(
      await (await fetch(`/api/expenses/summary/category?month=${m}`)).json(),
    );
  };

  useEffect(() => {
    loadSummaries(month);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box sx={{ maxWidth: 960, mx: "auto" }}>
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Typography variant="h4">合計</Typography>
        <Link href="/" style={{ textDecoration: "none" }}>
          <Button
            variant="outlined"
            sx={{ borderWidth: 2, "&:hover": { borderWidth: 2 } }}
          >
            ← 支出一覧へ戻る
          </Button>
        </Link>
      </Stack>

      {/* カテゴリ別（月選択・一番上） */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 1 }}>
          <Typography variant="h6">カテゴリ別の合計</Typography>
          <TextField
            label="対象月"
            type="month"
            size="small"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              loadSummaries(e.target.value);
            }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
        <CategoryPie data={categorySum} />
      </Paper>

      {/* 月ごと・週ごと（棒グラフ・横並び） */}
      <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ mb: 3 }}>
        <Paper sx={{ p: 2, flex: 1, minWidth: 0 }}>
          <Typography variant="h6" gutterBottom>
            月ごとの合計
          </Typography>
          <BarChart data={monthly} />
        </Paper>
        <Paper sx={{ p: 2, flex: 1, minWidth: 0 }}>
          <Typography variant="h6" gutterBottom>
            週ごとの合計
          </Typography>
          <BarChart data={weekly} />
        </Paper>
      </Stack>

      {/* 日ごとの合計（表） */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          日ごとの合計
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>日付</TableCell>
              <TableCell align="right">合計</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {daily.map((d) => (
              <TableRow key={d.period}>
                <TableCell>{d.period}</TableCell>
                <TableCell align="right">{yen(d.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

const shortLabel = (p: string) => {
  const parts = p.split("-");
  if (parts.length === 3) return `${Number(parts[1])}/${Number(parts[2])}`;
  if (parts.length === 2) return `${Number(parts[1])}月`;
  return p;
};

function BarChart({ data }: { data: Summary[] }) {
  if (data.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        データがありません。
      </Typography>
    );
  }
  const items = [...data].reverse(); // 古い→新しい（左→右）
  const max = Math.max(...items.map((d) => d.total));

  const barW = 34;
  const gap = 16;
  const chartH = 150;
  const padTop = 22;
  const padBottom = 34;
  const width = gap + items.length * (barW + gap);
  const height = padTop + chartH + padBottom;

  return (
    <Box sx={{ overflowX: "auto" }}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label="支出の推移（棒グラフ）"
        style={{ display: "block" }}
      >
        {items.map((d, i) => {
          const h = max > 0 ? (d.total / max) * chartH : 0;
          const x = gap + i * (barW + gap);
          const y = padTop + (chartH - h);
          const cx = x + barW / 2;
          return (
            <g key={d.period}>
              <rect x={x} y={y} width={barW} height={h} rx="4" fill="#3a7bc0" />
              <text
                x={cx}
                y={y - 6}
                textAnchor="middle"
                fontSize="10"
                fill="currentColor"
              >
                {d.total.toLocaleString()}
              </text>
              <text
                x={cx}
                y={height - 14}
                textAnchor="middle"
                fontSize="10.5"
                fill="currentColor"
                opacity="0.65"
              >
                {shortLabel(d.period)}
              </text>
            </g>
          );
        })}
      </svg>
    </Box>
  );
}

function CategoryPie({ data }: { data: CategorySummary[] }) {
  const total = data.reduce((s, d) => s + d.total, 0);
  if (total === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        この月のデータはありません。
      </Typography>
    );
  }

  const R = 90;
  const C = 100;
  let acc = 0;
  const slices = data.map((d, i) => {
    const a0 = (acc / total) * 2 * Math.PI;
    acc += d.total;
    const a1 = (acc / total) * 2 * Math.PI;
    return {
      ...d,
      a0,
      a1,
      color: PIE_COLORS[i % PIE_COLORS.length],
      pct: Math.round((d.total / total) * 100),
    };
  });
  const single = data.length === 1;

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" }}>
      <svg
        viewBox="0 0 200 200"
        width="200"
        height="200"
        role="img"
        aria-label="カテゴリ別の円グラフ"
      >
        {single ? (
          <circle cx={C} cy={C} r={R} fill={slices[0].color} />
        ) : (
          slices.map((s) => {
            const x0 = C + R * Math.sin(s.a0);
            const y0 = C - R * Math.cos(s.a0);
            const x1 = C + R * Math.sin(s.a1);
            const y1 = C - R * Math.cos(s.a1);
            const large = s.a1 - s.a0 > Math.PI ? 1 : 0;
            const d =
              `M ${C} ${C} L ${x0.toFixed(2)} ${y0.toFixed(2)} ` +
              `A ${R} ${R} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
            return (
              <path
                key={s.category}
                d={d}
                fill={s.color}
                stroke="#fff"
                strokeWidth="1.5"
              />
            );
          })
        )}
      </svg>

      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {slices.map((s) => (
          <Box
            component="li"
            key={s.category}
            sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}
          >
            <Box
              sx={{
                width: 13,
                height: 13,
                borderRadius: "3px",
                bgcolor: s.color,
                flexShrink: 0,
              }}
            />
            <Typography variant="body2">
              {s.category}　{yen(s.total)}（{s.pct}%）
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
