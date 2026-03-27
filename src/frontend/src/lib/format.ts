export function formatPKR(amount: bigint | number): string {
  const n = typeof amount === "bigint" ? Number(amount) : amount;
  return `PKR ${n.toLocaleString("en-PK")}`;
}

export function formatDeadline(nanoseconds: bigint): string {
  const ms = Number(nanoseconds) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTimestamp(nanoseconds: bigint): string {
  const ms = Number(nanoseconds) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function categoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    data_entry: "Data Entry",
    writing: "Writing",
    design: "Design",
    survey: "Survey",
    translation: "Translation",
    testing: "Testing",
    other: "Other",
  };
  return labels[cat] ?? cat;
}

export function categoryColor(cat: string): string {
  const colors: Record<string, string> = {
    data_entry: "bg-blue-100 text-blue-700",
    writing: "bg-purple-100 text-purple-700",
    design: "bg-pink-100 text-pink-700",
    survey: "bg-amber-100 text-amber-700",
    translation: "bg-cyan-100 text-cyan-700",
    testing: "bg-orange-100 text-orange-700",
    other: "bg-gray-100 text-gray-700",
  };
  return colors[cat] ?? "bg-gray-100 text-gray-700";
}

export function statusColor(status: string): string {
  const colors: Record<string, string> = {
    open: "bg-green-100 text-green-700",
    inProgress: "bg-blue-100 text-blue-700",
    completed: "bg-gray-100 text-gray-600",
    cancelled: "bg-red-100 text-red-700",
  };
  return colors[status] ?? "bg-gray-100 text-gray-600";
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    open: "Open",
    inProgress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  return labels[status] ?? status;
}

export function transactionLabel(type: string): string {
  const labels: Record<string, string> = {
    deposit: "Deposit",
    withdrawal: "Withdrawal",
    taskReward: "Task Reward",
    fee: "Platform Fee",
  };
  return labels[type] ?? type;
}
