"use client";
//type
export type TaskLog = {
  _id: string;
  userId: string;
  status: string;
  task: {
    _id: string;
    name?: string;
  } | null;
  name: string;
  date: string;
  finishedTime: string;
};

type FetchParams = {
  name?: string;
  page?: number;
  status?: string;
  searchDate?: string;
  searchDateFinished?: string;
};

type TaskLogStatus = {
  fail?: number;
  pending?: number;
  reject?: number;
  success?: number;
};

// ui

import {
  Check,
  ChevronsUpDown,
  ChevronDownIcon,
  ChevronDown,
  MoreHorizontal,
  FilePlusCorner,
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
    label: "สำเร็จ",
  },
  {
    value: "fail",
    label: "ไม่สำเร็จ",
  },
  {
    value: "pending",
    label: "รอดำเนินการ",
  },
  {
    value: "reject",
    label: "ยกเลิก",
  },
];

// table.1
export const columns: ColumnDef<TaskLog>[] = [
  {
    accessorKey: "taskName",
    header: "งาน",
    cell: ({ row }) => {
      if (row.original.task) {
        const taskMember = row.original.task;
        return <div>{taskMember?.name ?? "-"}</div>;
      } else {
        const taskGuest = row.original;
        return <div>{taskGuest?.name ?? "-"}</div>;
      }
    },
  },
  {
    accessorKey: "status",
    header: "สถานะ",
    cell: ({ row }) => {
      const status = row.original?.status;

      const STATUS_MAP: Record<string, { label: string; className: string }> = {
        success: {
          label: "สำเร็จ",
          className: "bg-lime-600 text-white",
        },
        pending: {
          label: "รอดำเนินการ",
          className: "bg-gray-900 text-white",
        },
        reject: {
          label: "ยกเลิก",
          className: "bg-orange-500 text-white",
        },
        fail: {
          label: "ไม่สำเร็จ",
          className: "bg-red-900 text-white",
        },
      };

      const config = STATUS_MAP[status];

      return (
        <div
          className={`inline-block rounded-sm w-24 text-center px-3 py-1 text-sm ${
            config?.className ?? "bg-gray-200 text-gray-600"
          }`}>
          {config?.label ?? "-"}
        </div>
      );
    },
  },
  {
    accessorKey: "finishedTime",
    header: "วันที่ต้องเสร็จ",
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
    header: "สร้างเมื่อ",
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
import { useAuth } from "@/context/AuthContext";
import axios from "axios";

// component
import { AuthHome } from "./AuthHome";
import Swal from "sweetalert2";
import { getGuestTaskLog, saveGuestTaskLog } from "@/lib/guestTaskSession";

export function MainHome() {
  const auth = useAuth();

  if (auth.status === "loading") {
    console.log("loading");
  }

  if (auth.status === "authenticated") {
    console.log("authenticated");
  }

  if (auth.status === "guest") {
    console.log("guest");
  }

  // me
  const [user, setUser] = React.useState<any>(null);
  const [name, setName] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  // search
  const [selectedStatus, setSelectedStatus] = React.useState<
    string | undefined
  >();
  const [searchStatus, setSearchStatus] = React.useState<string | undefined>();
  const [selectedName, setSelectedName] = React.useState<string | undefined>(
    ""
  );
  const [searchName, setSearchName] = React.useState<string | undefined>();
  // date create
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    undefined
  );
  const [searchDate, setSearchDate] = React.useState<Date | undefined>(
    undefined
  );
  // date finished
  const [selectedDateFinished, setSelectedDateFinished] = React.useState<
    Date | undefined
  >(undefined);
  const [searchDateFinished, setSearchDateFinished] = React.useState<
    Date | undefined
  >(undefined);

  // task-log
  const [taskLog, setTaskLog] = React.useState<TaskLog[]>([]);
  const [taskLogStatus, setTaskLogStatus] = React.useState<TaskLogStatus>();
  const [page, setPage] = React.useState(1);
  const [limit] = React.useState(10);
  const [totalPages, setTotalPages] = React.useState(1);
  // dialog
  const [openSearchDate, setOpenSearchDate] = React.useState(false);
  const [openSearchDateFinished, setOpenSearchDateFinished] =
    React.useState(false);
  const [openStatus, setOpenStatus] = React.useState(false);
  const [openTask, setOpenTask] = React.useState(false);
  const [valueStatus, setValueStatus] = React.useState("");
  const [openDate, setOpenDate] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [time, setTime] = React.useState("");
  const isDisabled = !name || !date || !time;

  //guest
  const createEmptyGuestResponse = () => ({
    data: [],
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
    },
    summary: {
      success: 0,
      pending: 0,
      fail: 0,
      reject: 0,
    },
  });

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
  const fetchTaskLog = async ({
    page = 1,
    status,
    name,
    searchDate,
    searchDateFinished,
  }: FetchParams = {}) => {
    try {
      if (auth.status === "guest") {
        const guest = getGuestTaskLog() ?? createEmptyGuestResponse();

        setTaskLog(guest.data);
        setTaskLogStatus(guest.summary);
        setTotalPages(guest.pagination.totalPages);

        return;
      }
      const res = await axios.get("/api/task-log", {
        params: {
          page,
          limit,
          ...(status && { status }),
          ...(name && { name }),
          ...(searchDate && { searchDate }),
          ...(searchDateFinished && { searchDateFinished }),
        },
        withCredentials: true,
      });
      setTaskLog(res.data.data);
      setTaskLogStatus(res.data.summary);
      setTotalPages(res.data.pagination.totalPages);
      console.log("data", res.data);
    } catch (err) {
      return null;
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
  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!date) return;

  //   // แยกเวลา
  //   const [hours, minutes, seconds = "0"] = time.split(":");

  //   const finishedTime = new Date(
  //     date.getFullYear(),
  //     date.getMonth(),
  //     date.getDate(),
  //     Number(hours),
  //     Number(minutes),
  //     Number(seconds),
  //     0
  //   );

  //   try {
  //     const resTask = await axios.post(
  //       "/api/task",
  //       { name },
  //       { withCredentials: true }
  //     );

  //     if (resTask.status === 201) {
  //       await axios.post(
  //         "/api/task-log",
  //         {
  //           taskId: resTask.data._id,
  //           finishedTime,
  //           date: resTask.data.createdAt,
  //         },
  //         { withCredentials: true }
  //       );

  //       setOpenTask(false);
  //       fetchTaskLog();
  //       await Swal.fire({
  //         icon: "success",
  //         title: "create success",
  //         timer: 1200,
  //         showConfirmButton: false,
  //       });
  //     }
  //   } catch (error: any) {
  //     Swal.fire({
  //       icon: "error",
  //       title: "create failed",
  //       text: error.response?.data?.message,
  //     });
  //   }
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;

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

    // GUEST FLOW
    if (auth.status === "guest") {
      const existing = getGuestTaskLog() ?? createEmptyGuestResponse();

      const newItem = {
        _id: crypto.randomUUID(),
        taskId: crypto.randomUUID(),
        userId: "guest",
        date: new Date().toISOString(),
        finishedTime: finishedTime.toISOString(),
        name,
        status: "pending",
      };

      const newData = [newItem, ...existing.data];

      const newSummary = {
        ...existing.summary,
        pending: existing.summary.pending + 1,
      };

      const payload = {
        data: newData,
        pagination: {
          ...existing.pagination,
          total: newData.length,
          totalPages: 1,
        },
        summary: newSummary,
      };

      saveGuestTaskLog(payload);

      setOpenTask(false);
      fetchTaskLog();
      Swal.fire({
        icon: "success",
        title: "create success (guest)",
        timer: 1200,
        showConfirmButton: false,
      });
      return;
    }

    // AUTH FLOW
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
        Swal.fire({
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
    setSearchName(selectedName || undefined);
    setSearchDate(selectedDate || undefined);
    setSearchDateFinished(selectedDateFinished || undefined);
  };

  const handleReset = () => {
    fetchTaskLog();
    setSelectedStatus(undefined);
    setSearchStatus(undefined);
    setValueStatus("");
    setSelectedName("");
    setSelectedDate(undefined);
    setSelectedDateFinished(undefined);
  };

  React.useEffect(() => {
    refreshAuth();
  }, []);

  const formatDateTH = (date: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok",
    }).format(date);

  React.useEffect(() => {
    if (auth.status !== "loading") {
      fetchTaskLog({
        page,
        status: searchStatus,
        name: searchName,
        searchDate: searchDate ? formatDateTH(searchDate) : undefined,
        searchDateFinished: searchDateFinished
          ? formatDateTH(searchDateFinished)
          : undefined,
      });
    }
  }, [
    page,
    searchStatus,
    searchName,
    searchDate,
    searchDateFinished,
    auth.status,
  ]);

  return (
    <div className="flex">
      {/* <aside className="w-96  min-h-screen  p-5 border-r border-white ">
        <h2>logo</h2>
      </aside> */}

      <div className="flex flex-col w-full">
        <header className="flex   w-full gap-5 p-5">
          {/* <div>lnwZa888</div> */}
          {/* 1 create task */}
          <div>
            <Dialog open={openTask} onOpenChange={setOpenTask}>
              <DialogTrigger className="hover:cursor-pointer flex items-center gap-2">
                <FilePlusCorner size={20} />
                สร้างงาน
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
          <div className="flex gap-5 items-center  px-4 ">
            <div>สำเร็จ: {taskLogStatus?.success}</div>|
            <div>ไม่สำเร็จ: {taskLogStatus?.fail}</div>|
            <div>รอดำเนินการ: {taskLogStatus?.pending}</div>|
            <div>ยกเลิก: {taskLogStatus?.reject}</div>|
          </div>
          <div className="ml-auto">
            <AuthHome user={user} onAuthChange={refreshAuth} />
          </div>
        </header>

        <main className="flex flex-col  gap-5">
          <div>
            {/* {taskLog.map((item) => (
              <div key={item._id}>{item.finishedTime}</div>
            ))} */}
            <div className="w-full ">
              <div className="flex items-center ">
                <div className=" flex gap-2 ">
                  {/* 1.1select search */}
                  <div>
                    <Input
                      value={selectedName}
                      onChange={(e) => setSelectedName(e.target.value)}
                      type="text"
                      id="text"
                      placeholder="กรอกชื่องาน"
                      className="w-[260px] rounded-none placeholder:text-black placeholder:font-bold justify-between hover:cursor-pointer border-none bg-white text-black"
                    />
                  </div>
                  {/* <Popover open={open} onOpenChange={setOpen}>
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
                  </Popover> */}
                  {/* 1.2select stutus */}
                  <div>
                    <Popover open={openStatus} onOpenChange={setOpenStatus}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openStatus}
                          className="w-[260px] rounded-none justify-between hover:cursor-pointer border-none bg-white text-black">
                          {valueStatus
                            ? status.find(
                                (status) => status.value === valueStatus
                              )?.label
                            : "เลือกสถานะ"}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[260px] bg-white text-black p-0 border-none ">
                        <Command>
                          {/* <CommandInput
                            placeholder="ค้นหา สถานะ..."
                            className="h-9 "
                          /> */}
                          <CommandList>
                            <CommandEmpty>No status found.</CommandEmpty>
                            <CommandGroup className="p-0 ">
                              {status.map((status) => (
                                <CommandItem
                                  className="flex flex-col p-0 "
                                  key={status.value}
                                  value={status.value}
                                  onSelect={(currentValue) => {
                                    setValueStatus(
                                      currentValue === valueStatus
                                        ? ""
                                        : currentValue
                                    );
                                    setOpenStatus(false);
                                    setSelectedStatus(status.value);
                                  }}>
                                  <div className="flex hover:bg-stone-100 hover:text-black font-bold hover:cursor-pointer w-full p-2">
                                    {status.label}
                                    <Check
                                      className={cn(
                                        "ml-auto",
                                        valueStatus === status.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  {/* 1.3select date */}
                  <div className="flex flex-col gap-3">
                    <Popover
                      open={openSearchDateFinished}
                      onOpenChange={setOpenSearchDateFinished}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          id="date"
                          className="w-[260px] rounded-none  placeholder:text-black placeholder:font-bold justify-between hover:cursor-pointer border-none bg-white text-black">
                          {selectedDateFinished
                            ? selectedDateFinished.toLocaleDateString()
                            : "เลือกวันที่เสร็จสิ้น"}
                          <ChevronDownIcon />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto overflow-hidden p-0 bg-white border-none  text-black font-bold"
                        align="start">
                        <Calendar
                          mode="single"
                          selected={searchDateFinished}
                          captionLayout="dropdown"
                          onSelect={(selectedDateFinished) => {
                            setSelectedDateFinished(selectedDateFinished);
                            setOpenSearchDateFinished(false);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  {/* 1.4select date */}
                  <div className="flex flex-col gap-3">
                    <Popover
                      open={openSearchDate}
                      onOpenChange={setOpenSearchDate}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          id="date"
                          className="w-[260px] rounded-none  placeholder:text-black placeholder:font-bold justify-between hover:cursor-pointer border-none bg-white text-black">
                          {selectedDate
                            ? selectedDate.toLocaleDateString()
                            : "เลือกวันที่สร้าง"}
                          <ChevronDownIcon />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto overflow-hidden p-0 bg-white border-none  text-black font-bold"
                        align="start">
                        <Calendar
                          mode="single"
                          selected={searchDate}
                          captionLayout="dropdown"
                          onSelect={(selectedDate) => {
                            setSelectedDate(selectedDate);
                            setOpenSearchDate(false);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="flex gap-2 pr-5">
                    <div onClick={handleSearch}>
                      <Button variant="outline">Search</Button>
                    </div>
                    <div onClick={handleReset}>
                      <Button variant="outline">Reset</Button>
                    </div>
                  </div>
                </div>
                {/* table */}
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
              <div className="overflow-hidden rounded-none border-none ">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow
                        key={headerGroup.id}
                        className="bg-stone-900 rounded-none border-none">
                        {headerGroup.headers.map((header) => {
                          return (
                            <TableHead key={header.id} className="pl-2 py-1">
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
                          className="border-none"
                          key={row.id}
                          data-state={row.getIsSelected() && "selected"}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              className="border-b-[1px] border-dashed  font-semibold border-stone-800"
                              key={cell.id}>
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
