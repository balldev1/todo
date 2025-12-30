"use client";
//type
export type TaskLog = {
  _id: string;
  userId: string;
  status: string;
  taskId: {
    _id: string;
    name?: string;
  } | null;
  date: string;
  finishedTime: string;
};

// ui

import {
  Check,
  ChevronsUpDown,
  ChevronDownIcon,
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const status = [
  {
    value: "success",
    label: "Success",
  },
  {
    value: "pedding",
    label: "Pedding",
  },
  {
    value: "reject",
    label: "Reject",
  },
  {
    value: "fail",
    label: "Fail",
  },
];

// table.1
export const columns: ColumnDef<TaskLog>[] = [
  {
    accessorKey: "taskName",
    header: "Task",
    cell: ({ row }) => {
      const task = row.original.taskId;
      return <div>{task?.name ?? "-"}</div>;
    },
  },
  {
    accessorKey: "status",
    header: "Staus",
    cell: ({ row }) => {
      const task = row.original;
      return <div>{task?.status ?? "-"}</div>;
    },
  },
  {
    accessorKey: "finishedTime",
    header: "Finished Time",
    cell: ({ row }) => {
      const date = new Date(row.original.finishedTime);
      return (
        <div>
          {date.toLocaleString("th-TH", {
            timeZone: "Asia/Bangkok",
          })}
        </div>
      );
    },
  },
  {
    accessorKey: "date",
    header: "Created At",
    cell: ({ row }) => {
      const date = new Date(row.original.date);
      return <div>{date.toLocaleDateString("th-TH")}</div>;
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const payment = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(payment._id)}>
              Copy payment ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>View customer</DropdownMenuItem>
            <DropdownMenuItem>View payment details</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

// next
import * as React from "react";
import axios from "axios";

// component
import { AuthHome } from "./AuthHome";
import Swal from "sweetalert2";

export function MainHome() {
  // me
  const [user, setUser] = React.useState<any>(null);
  const [name, setName] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  // search
  const [selectedStatus, setSelectedStatus] = React.useState<
    string | undefined
  >();
  const [searchStatus, setSearchStatus] = React.useState<string | undefined>();

  // task-log
  const [taskLog, setTaskLog] = React.useState<TaskLog[]>([]);
  const [page, setPage] = React.useState(1);
  const [limit] = React.useState(10);
  const [totalPages, setTotalPages] = React.useState(1);

  // dialog
  const [open, setOpen] = React.useState(false);
  const [openTask, setOpenTask] = React.useState(false);
  const [valueStatus, setValueStatus] = React.useState("");
  const [openDate, setOpenDate] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [time, setTime] = React.useState("");
  const isDisabled = !name || !date || !time;

  // table.2
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const table = useReactTable({
    data: taskLog,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // function
  type FetchParams = {
    page?: number;
    status?: string;
  };

  const fetchTaskLog = async ({ page = 1, status }: FetchParams = {}) => {
    try {
      const res = await axios.get("/api/task-log", {
        params: {
          page,
          limit,
          ...(status && { status }),
        },
        withCredentials: true,
      });

      setTaskLog(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch (err) {
      console.error(err);
    }
  };

  // Auth
  const fetchMe = async () => {
    try {
      const res = await axios.get("/api/auth/me", {
        withCredentials: true,
      });

      return res.data.user;
    } catch {
      return null;
    }
  };

  const refreshAuth = async () => {
    const me = await fetchMe();
    setUser(me);
  };

  // create task
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;

    // แยกเวลา
    const [hours, minutes, seconds = "0"] = time.split(":");

    const finishedTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      Number(hours),
      Number(minutes),
      Number(seconds),
      0
    );

    try {
      const resTask = await axios.post(
        "/api/task",
        { name },
        { withCredentials: true }
      );

      if (resTask.status === 201) {
        await axios.post(
          "/api/task-log",
          {
            taskId: resTask.data._id,
            finishedTime,
            date: resTask.data.createdAt,
          },
          { withCredentials: true }
        );

        setOpenTask(false);
        fetchTaskLog();
        await Swal.fire({
          icon: "success",
          title: "create success",
          timer: 1200,
          showConfirmButton: false,
        });
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "create failed",
        text: error.response?.data?.message,
      });
    }
  };

  const handleSearch = () => {
    setPage(1);
    setSearchStatus(selectedStatus || undefined);
  };

  const handleReset = () => {
    fetchTaskLog();
    setSelectedStatus(undefined); // reset ค่าที่เลือก
    setSearchStatus(undefined); // reset ค่าที่ใช้ search
    setValueStatus("");
  };

  React.useEffect(() => {
    refreshAuth();
  }, []);

  React.useEffect(() => {
    fetchTaskLog({
      page,
      status: searchStatus,
    });
  }, [page, searchStatus]);

  return (
    <div className="flex">
      <aside className="w-96  min-h-screen  p-5 border-r border-white ">
        <h2>logo</h2>
      </aside>

      <div className="flex flex-col w-full">
        <header className="flex border w-full gap-5 p-5">
          <div>Sawan dee ja Guest ?</div>
          {/* 1 create task */}
          <div>
            <Dialog open={openTask} onOpenChange={setOpenTask}>
              <DialogTrigger className="hover:cursor-pointer">
                create Task
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Task to your account?</DialogTitle>
                  <DialogDescription>
                    Enter your email below to login to your account
                  </DialogDescription>
                </DialogHeader>
                {/* name,taskId, finishedTime , date */}
                <form onSubmit={handleSubmit}>
                  <div className="flex flex-col gap-6">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        placeholder="name"
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    {/* date */}
                    <div className="flex gap-4">
                      <div className="flex flex-col gap-3">
                        <Label htmlFor="date-picker" className="px-1">
                          Date
                        </Label>
                        <Popover open={openDate} onOpenChange={setOpenDate}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              id="date-picker"
                              className="w-32 justify-between font-normal">
                              {date ? date.toLocaleDateString() : "Select date"}
                              <ChevronDownIcon />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-auto overflow-hidden p-0"
                            align="start">
                            <Calendar
                              mode="single"
                              selected={date}
                              captionLayout="dropdown"
                              onSelect={(date) => {
                                setDate(date);
                                setOpenDate(false);
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="flex flex-col gap-3">
                        <Label htmlFor="time-picker" className="px-1">
                          Time
                        </Label>
                        <Input
                          type="time"
                          id="time-picker"
                          step="1"
                          defaultValue="00:00:00"
                          onChange={(e) => setTime(e.target.value)}
                          className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                        />
                      </div>
                    </div>
                  </div>
                  <Button
                    disabled={isDisabled}
                    type="submit"
                    className="w-full">
                    Create Task
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          <div>month</div>
          <div>all count</div>
          <div>success</div>
          <div>pedding</div>
          <div>reject</div>
          <div>fail</div>
          <div className="ml-auto">
            <AuthHome user={user} onAuthChange={refreshAuth} />
          </div>
        </header>

        <main className="flex flex-col p-5  gap-5">
          <div>
            {/* {taskLog.map((item) => (
              <div key={item._id}>{item.finishedTime}</div>
            ))} */}
            <div className="w-full">
              <div className="flex items-center py-4">
                <div className=" flex gap-5">
                  {/* 2 select Month */}
                  {/* <div>
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={open}
                          className="w-[200px] justify-between">
                          {value
                            ? frameworks.find(
                                (framework) => framework.value === value
                              )?.label
                            : "Select framework..."}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0">
                        <Command>
                          <CommandInput
                            placeholder="Search framework..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>No framework found.</CommandEmpty>
                            <CommandGroup>
                              {frameworks.map((framework) => (
                                <CommandItem
                                  key={framework.value}
                                  value={framework.value}
                                  onSelect={(currentValue) => {
                                    setValue(
                                      currentValue === value ? "" : currentValue
                                    );
                                    setOpen(false);
                                  }}>
                                  {framework.label}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      value === framework.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div> */}
                  {/* 3 select stutus */}
                  <div>
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={open}
                          className="w-[200px] justify-between">
                          {valueStatus
                            ? status.find(
                                (status) => status.value === valueStatus
                              )?.label
                            : "Select status..."}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0">
                        <Command>
                          <CommandInput
                            placeholder="Search status..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>No status found.</CommandEmpty>
                            <CommandGroup>
                              {status.map((status) => (
                                <CommandItem
                                  key={status.value}
                                  value={status.value}
                                  onSelect={(currentValue) => {
                                    setValueStatus(
                                      currentValue === valueStatus
                                        ? ""
                                        : currentValue
                                    );
                                    setOpen(false);
                                    setSelectedStatus(status.value);
                                  }}>
                                  {status.label}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      valueStatus === status.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  {/* 4 select search */}
                  {/* <div>
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={open}
                          className="w-[200px] justify-between">
                          {value
                            ? frameworks.find(
                                (framework) => framework.value === value
                              )?.label
                            : "Select framework..."}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0">
                        <Command>
                          <CommandInput
                            placeholder="Search framework..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>No framework found.</CommandEmpty>
                            <CommandGroup>
                              {frameworks.map((framework) => (
                                <CommandItem
                                  key={framework.value}
                                  value={framework.value}
                                  onSelect={(currentValue) => {
                                    setValue(
                                      currentValue === value ? "" : currentValue
                                    );
                                    setOpen(false);
                                  }}>
                                  {framework.label}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      value === framework.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div> */}
                  <div onClick={handleSearch}>
                    <Button variant="outline">Button</Button>
                  </div>
                  <div onClick={handleReset}>
                    <Button variant="outline">Reset</Button>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="ml-auto">
                      Columns <ChevronDown />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {table
                      .getAllColumns()
                      .filter((column) => column.getCanHide())
                      .map((column) => {
                        return (
                          <DropdownMenuCheckboxItem
                            key={column.id}
                            className="capitalize"
                            checked={column.getIsVisible()}
                            onCheckedChange={(value) =>
                              column.toggleVisibility(!!value)
                            }>
                            {column.id}
                          </DropdownMenuCheckboxItem>
                        );
                      })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="overflow-hidden rounded-md border">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          return (
                            <TableHead key={header.id}>
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                            </TableHead>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow
                          key={row.id}
                          data-state={row.getIsSelected() && "selected"}>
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
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center">
                          No results.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="flex items-center justify-end space-x-2 py-4">
                <div className="text-muted-foreground flex-1 text-sm">
                  {table.getFilteredSelectedRowModel().rows.length} of{" "}
                  {table.getFilteredRowModel().rows.length} row(s) selected.
                </div>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}>
                    Previous
                  </Button>

                  <span className="text-sm">
                    Page {page} / {totalPages}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}>
                    Next
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
