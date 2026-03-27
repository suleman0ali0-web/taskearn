import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Info, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TaskCategory } from "../backend.d";
import { useCreateTask } from "../hooks/useQueries";

const CATEGORIES = [
  { value: TaskCategory.data_entry, label: "Data Entry" },
  { value: TaskCategory.writing, label: "Writing" },
  { value: TaskCategory.design, label: "Design" },
  { value: TaskCategory.survey, label: "Survey" },
  { value: TaskCategory.translation, label: "Translation" },
  { value: TaskCategory.testing, label: "Testing" },
  { value: TaskCategory.other, label: "Other" },
];

interface PostTaskPageProps {
  onNavigate: (page: string) => void;
}

export default function PostTaskPage({ onNavigate }: PostTaskPageProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory | "">("");
  const [rewardStr, setRewardStr] = useState("");
  const [deadline, setDeadline] = useState("");
  const createTask = useCreateTask();

  const reward = Number.parseInt(rewardStr) || 0;
  const workerReceives = Math.floor(reward * 0.9);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !category || !reward || !deadline) {
      toast.error("Please fill in all fields");
      return;
    }
    const deadlineNs = BigInt(new Date(deadline).getTime()) * 1_000_000n;
    try {
      await createTask.mutateAsync({
        title,
        description,
        category: category as TaskCategory,
        reward: BigInt(reward),
        deadline: deadlineNs,
      });
      toast.success("Task posted successfully! Workers can now apply.");
      onNavigate("my-tasks");
    } catch (e: unknown) {
      toast.error(
        `Failed to post task: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-2xl font-bold mb-6"
      >
        Post a Task
      </motion.h1>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Task Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Task Title</Label>
                <Input
                  data-ocid="post_task.title.input"
                  id="title"
                  placeholder="e.g. Translate 500 words English to Urdu"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  data-ocid="post_task.description.textarea"
                  id="description"
                  placeholder="Describe the task requirements in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as TaskCategory)}
                >
                  <SelectTrigger data-ocid="post_task.category.select">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reward">Reward Amount (PKR)</Label>
                <Input
                  data-ocid="post_task.reward.input"
                  id="reward"
                  type="number"
                  min="100"
                  placeholder="e.g. 500"
                  value={rewardStr}
                  onChange={(e) => setRewardStr(e.target.value)}
                  required
                />
                {reward > 0 && (
                  <div className="flex items-start gap-1.5 p-2 rounded-lg bg-secondary text-sm">
                    <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <span>
                      Worker receives{" "}
                      <strong>
                        PKR {workerReceives.toLocaleString("en-PK")}
                      </strong>{" "}
                      (90%). Platform fee: PKR{" "}
                      {(reward - workerReceives).toLocaleString("en-PK")} (10%).
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  data-ocid="post_task.deadline.input"
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <Button
                data-ocid="post_task.submit_button"
                type="submit"
                disabled={createTask.isPending}
                className="w-full h-12 text-base font-semibold"
              >
                {createTask.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Posting
                    Task...
                  </>
                ) : (
                  "Post Task"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
