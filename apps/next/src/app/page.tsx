"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import {
  Box,
  Button,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

type Expense = { id: number; date: string; amount: number; category: string };
type Category = { id: number; name: string };

export default function Home() {
  const [rows, setRows] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const loadExpenses = async () => {
    setRows(await (await fetch("/api/expenses")).json());
  };
  const loadCategories = async () => {
    const cats: Category[] = await (await fetch("/api/categories")).json();
    setCategories(cats);
    setCategory((prev) =>
      cats.some((c) => c.name === prev) ? prev : (cats[0]?.name ?? ""),
    );
  };
  const reload = async () => {
    await loadCategories();
    await loadExpenses();
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async () => {
    if (!date || !amount) return;
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, amount: Number(amount), category }),
    });
    setDate("");
    setAmount("");
    reload();
  };

  const confirmDelete = async () => {
    if (deleteTargetId === null) return;
    await fetch(`/api/expenses/${deleteTargetId}`, { method: "DELETE" });
    setDeleteTargetId(null);
    reload();
  };

  const processRowUpdate = async (newRow: Expense) => {
    await fetch(`/api/expenses/${newRow.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: newRow.date,
        amount: Number(newRow.amount),
        category: newRow.category,
      }),
    });
    reload();
    return newRow;
  };

  const handleAddCategory = async () => {
    const name = newCategory.trim();
    if (!name) return;
    await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setNewCategory("");
    loadCategories();
  };

  const handleDeleteCategory = async (id: number) => {
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    loadCategories();
  };

  const columns: GridColDef[] = [
    { field: "date", headerName: "日付", width: 130, editable: true },
    {
      field: "amount",
      headerName: "金額",
      width: 110,
      editable: true,
      type: "number",
    },
    {
      field: "category",
      headerName: "カテゴリ",
      width: 130,
      editable: true,
      type: "singleSelect",
      valueOptions: categories.map((c) => c.name),
    },
    {
      field: "actions",
      headerName: "操作",
      width: 90,
      sortable: false,
      renderCell: (params) => (
        <Button
          color="error"
          size="small"
          onClick={() => setDeleteTargetId(params.row.id)}
        >
          削除
        </Button>
      ),
    },
  ];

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
        <Typography variant="h4">家計簿</Typography>
        <Link href="/summary" style={{ textDecoration: "none" }}>
          <Button
            variant="outlined"
            sx={{ borderWidth: 2, "&:hover": { borderWidth: 2 } }}
          >
            合計を見る →
          </Button>
        </Link>
      </Stack>

      {/* 支出を追加 */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          支出を追加
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ alignItems: "center" }}
        >
          <TextField
            label="日付"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="金額"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <TextField
            label="カテゴリ"
            select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            sx={{ minWidth: 120 }}
          >
            {categories.map((c) => (
              <MenuItem key={c.id} value={c.name}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" onClick={handleAdd}>
            追加
          </Button>
        </Stack>

        {/* カテゴリを追加（まるごと折りたたみ） */}
        <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px solid #eee" }}>
          <Button
            size="small"
            onClick={() => setShowCategoryManager((v) => !v)}
          >
            {showCategoryManager ? "▲ 閉じる" : "▼ カテゴリを追加"}
          </Button>
          <Collapse in={showCategoryManager}>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "center", mt: 2, mb: 2 }}
            >
              <TextField
                label="新しいカテゴリ"
                size="small"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <Button
                variant="outlined"
                size="small"
                onClick={handleAddCategory}
              >
                追加
              </Button>
            </Stack>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {categories.map((c) => (
                <Chip
                  key={c.id}
                  label={c.name}
                  size="small"
                  onDelete={() => handleDeleteCategory(c.id)}
                />
              ))}
            </Box>
          </Collapse>
        </Box>
      </Paper>

      {/* 支出一覧 */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          支出一覧（セルをダブルクリックで編集）
        </Typography>
        <Box sx={{ height: 380 }}>
          <DataGrid
            rows={rows}
            columns={columns}
            processRowUpdate={processRowUpdate}
            onProcessRowUpdateError={(e) => console.error(e)}
          />
        </Box>
      </Paper>

      {/* 削除確認ダイアログ */}
      <Dialog
        open={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
      >
        <DialogTitle>削除の確認</DialogTitle>
        <DialogContent>
          <DialogContentText>この支出を削除しますか？</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTargetId(null)}>キャンセル</Button>
          <Button color="error" onClick={confirmDelete}>
            削除
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
