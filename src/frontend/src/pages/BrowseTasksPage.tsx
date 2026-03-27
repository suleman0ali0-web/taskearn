import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Loader2, Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TaskCategory } from "../backend.d";
import { useApplyForTask, useGetOpenTasks } from "../hooks/useQueries";
import {
  categoryColor,
  categoryLabel,
  formatDeadline,
  formatPKR,
} from "../lib/format";

const ALL_CATEGORIES = [
  { value: "all", label: "All" },
  { value: TaskCategory.data_entry, label: "Data Entry" },
  { value: TaskCategory.writing, label: "Writing" },
  { value: TaskCategory.design, label: "Design" },
  { value: TaskCategory.survey, label: "Survey" },
  { value: TaskCategory.translation, label: "Translation" },
  { value: TaskCategory.testing, label: "Testing" },
  { value: TaskCategory.other, label: "Other" },
];

interface BrowseTasksPageProps {
  onNavigate?: (page: string) => void;
}

export default function BrowseTasksPage({ onNavigate }: BrowseTasksPageProps) {
  const { data: tasks, isLoading } = useGetOpenTasks();
  const applyMutation = useApplyForTask();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [appliedTaskIds, setAppliedTaskIds] = useState<Set<string>>(new Set());
  const [youtubeApplied, setYoutubeApplied] = useState(false);

  const filtered = (tasks ?? []).filter((t) => {
    const matchCat =
      selectedCategory === "all" || t.category === selectedCategory;
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleApply = async (taskId: bigint) => {
    try {
      await applyMutation.mutateAsync(taskId);
      setAppliedTaskIds((prev) => new Set(prev).add(taskId.toString()));
      toast.success(
        "Applied successfully! The client will review your application.",
      );
    } catch (e: unknown) {
      toast.error(
        `Failed to apply: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-2xl font-bold mb-4"
      >
        Browse Tasks
      </motion.h1>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-ocid="browse.search_input"
          className="pl-9"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        {ALL_CATEGORIES.map(({ value, label }) => (
          <button
            type="button"
            key={value}
            data-ocid="browse.filter.tab"
            onClick={() => setSelectedCategory(value)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              selectedCategory === value
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-accent"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Featured WhatsApp Device Task */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
        data-ocid="browse.whatsapp_task.card"
      >
        <Card className="shadow-card border-2 border-green-500/60 bg-[#111]">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                <span className="inline-flex w-6 h-6 rounded-full bg-green-500 items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="white"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.977-1.418A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a7.946 7.946 0 01-4.054-1.107l-.29-.174-3.003.856.845-3.073-.19-.307A7.944 7.944 0 014 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z" />
                  </svg>
                </span>
                Link WhatsApp Device
              </CardTitle>
              <Badge className="text-xs shrink-0 bg-green-600 text-white">
                Easy
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-400 mb-3">
              Link your WhatsApp device to earn WhatsApp income, task income,
              and online income daily.
            </p>
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-green-400 text-lg">Daily Earn</p>
              <Button
                data-ocid="browse.whatsapp_task.open_button"
                size="sm"
                onClick={() => onNavigate?.("whatsapp-device")}
                className="bg-green-600 hover:bg-green-500 text-white"
              >
                Link Device
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Featured YouTube Task */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
        data-ocid="browse.youtube_task.card"
      >
        <Card className="shadow-card border-2 border-yellow-500/60 bg-[#111]">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-semibold text-white">
                Subscribe to YouTube Channel
              </CardTitle>
              <Badge className="text-xs shrink-0 bg-blue-600 text-white">
                Social
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-400 mb-3">
              Subscribe to @dangerougamer-0 on YouTube and earn Rs5000 reward!
            </p>
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-green-400 text-lg">Rs5,000</p>
              <Button
                data-ocid="browse.youtube_task.apply_button"
                size="sm"
                disabled={youtubeApplied}
                onClick={() => {
                  setYoutubeApplied(true);
                  toast.success(
                    "Task applied! Reward will be credited after verification.",
                  );
                }}
                className={
                  youtubeApplied
                    ? "bg-green-100 text-green-700 hover:bg-green-100"
                    : ""
                }
              >
                {youtubeApplied ? "✓ Applied" : "Apply Now"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="browse.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="browse.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <ListTodoIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No tasks found</p>
          <p className="text-sm">Try a different category or search term</p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          className="space-y-3"
        >
          {filtered.map((task, i) => {
            const isApplied = appliedTaskIds.has(task.id.toString());
            return (
              <motion.div
                key={task.id.toString()}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0 },
                }}
                data-ocid={`browse.task.item.${i + 1}`}
              >
                <Card className="shadow-card hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base font-semibold line-clamp-1">
                        {task.title}
                      </CardTitle>
                      <Badge
                        className={`text-xs shrink-0 ${categoryColor(task.category)}`}
                      >
                        {categoryLabel(task.category)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {task.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="font-display font-bold text-primary text-lg">
                          {formatPKR(task.reward)}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Due{" "}
                          {formatDeadline(task.deadline)}
                        </p>
                      </div>
                      <Button
                        data-ocid={`browse.task.apply_button.${i + 1}`}
                        size="sm"
                        disabled={isApplied || applyMutation.isPending}
                        onClick={() => handleApply(task.id)}
                        className={
                          isApplied
                            ? "bg-green-100 text-green-700 hover:bg-green-100"
                            : ""
                        }
                      >
                        {applyMutation.isPending && !isApplied ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isApplied ? (
                          "\u2713 Applied"
                        ) : (
                          "Apply Now"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

function ListTodoIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <title>No tasks</title>
      <path
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
        strokeLinecap="round"
      />
    </svg>
  );
}
