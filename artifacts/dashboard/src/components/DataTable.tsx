import { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CSVLink } from "react-csv";
import { Download } from "lucide-react";

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  searchPlaceholder?: string;
  csvFilename?: string;
  isDark?: boolean;
}

const PAGE_SIZE_OPTIONS = [25, 50, 75, 100] as const;

function flattenForCsv(data: Record<string, unknown>[]): Record<string, string>[] {
  return data.map(row => {
    const flat: Record<string, string> = {};
    for (const [key, val] of Object.entries(row)) {
      if (Array.isArray(val)) {
        flat[key] = val.join(", ");
      } else if (val === null || val === undefined) {
        flat[key] = "";
      } else {
        flat[key] = String(val);
      }
    }
    return flat;
  });
}

export function DataTable<T>({ data, columns, searchPlaceholder = "Search all columns...", csvFilename, isDark = false }: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [pageSize, setPageSizeState] = useState<number>(25);
  const [pageIndex, setPageIndex] = useState(0);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, pagination: { pageIndex, pageSize } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater({ pageIndex, pageSize }) : updater;
      setPageIndex(next.pageIndex);
      setPageSizeState(next.pageSize);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handlePageSizeChange = (value: string) => {
    if (value === "all") {
      setPageSizeState(data.length || 1);
    } else {
      setPageSizeState(Number(value));
    }
    setPageIndex(0);
  };

  const csvData = useMemo(() => {
    if (!csvFilename) return [];
    const filtered = table.getFilteredRowModel().rows.map(r => r.original as Record<string, unknown>);
    return flattenForCsv(filtered);
  }, [table.getFilteredRowModel().rows, csvFilename]);

  const totalRows = table.getFilteredRowModel().rows.length;
  const showPagination = table.getPageCount() > 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Input
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="max-w-sm"
          />
          <div className="flex items-center gap-2 text-sm whitespace-nowrap">
            <span className="text-muted-foreground">Rows per page</span>
            <select
              value={!PAGE_SIZE_OPTIONS.includes(pageSize as typeof PAGE_SIZE_OPTIONS[number]) ? "all" : String(pageSize)}
              onChange={(e) => handlePageSizeChange(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              {PAGE_SIZE_OPTIONS.map(size => (
                <option key={size} value={String(size)}>{size}</option>
              ))}
              <option value="all">All</option>
            </select>
          </div>
        </div>
        {csvFilename && csvData.length > 0 && (
          <CSVLink
            data={csvData}
            filename={csvFilename}
            className="print:hidden inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
            style={{
              backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f0f2f0",
              color: isDark ? "#c8c9cc" : "#4b5563",
            }}
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </CSVLink>
        )}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className={header.column.getCanSort() ? "cursor-pointer select-none whitespace-nowrap" : "whitespace-nowrap"}
                  >
                    <div className="flex items-center gap-2">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {{ asc: " \u2191", desc: " \u2193" }[
                        header.column.getIsSorted() as string
                      ] ?? null}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {totalRows === 0
            ? "No results"
            : `Showing ${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to ${Math.min(
                (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                totalRows
              )} of ${totalRows} results`}
        </div>
        {showPagination && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
