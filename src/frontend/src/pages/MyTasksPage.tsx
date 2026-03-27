import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Clock, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TaskStatus, UserRole } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useApproveTaskCompletion,
  useGetCallerUserProfile,
  useGetOpenTasks,
  useSubmitTaskProof,
} from "../hooks/useQueries";
import {
  categoryColor,
  categoryLabel,
  formatDeadline,
  formatPKR,
  statusColor,
  statusLabel,
} from "../lib/format";

export default function MyTasksPage() {
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();
  const { data: allTasks, isLoading } = useGetOpenTasks();
  const submitProof = useSubmitTaskProof();
  const approveCompletion = useApproveTaskCompletion();
  const [proofTexts, setProofTexts] = useState<Record<string, string>>({});

  const myPrincipal = identity?.getPrincipal().toString();
  const isWorker = profile?.role === UserRole.worker;

  const myTasks = (allTasks ?? []).filter((t) => {
    if (isWorker) {
      return t.worker?.toString() === myPrincipal;
    }
    return t.client.toString() === myPrincipal;
  });

  const handleSubmitProof = async (taskId: bigint) => {
    const proof = proofTexts[taskId.toString()];
    if (!proof?.trim()) {
      toast.error("Please enter your proof of completion");
      return;
    }
    try {
      await submitProof.mutateAsync({ taskId, proof });
      toast.success("Proof submitted! Waiting for client approval.");
    } catch (e: unknown) {
      toast.error(
        `Failed to submit: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  const handleApprove = async (taskId: bigint) => {
    try {
      await approveCompletion.mutateAsync(taskId);
      toast.success("Task approved! Payment has been released.");
    } catch (e: unknown) {
      toast.error(
        `Failed to approve: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-2xl font-bold mb-6"
      >
        My Tasks
      </motion.h1>

      {isLoading ? (
        <div className="space-y-3" data-ocid="my_tasks.loading_state">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : myTasks.length === 0 ? (
        <div
          data-ocid="my_tasks.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <p className="font-medium text-lg">No tasks yet</p>
          <p className="text-sm">
            {isWorker
              ? "Apply for tasks to see them here"
              : "Post tasks to get started"}
          </p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          className="space-y-4"
        >
          {myTasks.map((task, i) => (
            <motion.div
              key={task.id.toString()}
              variants={{
                hidden: { opacity: 0, y: 12 },
                visible: { opacity: 1, y: 0 },
              }}
              data-ocid={`my_tasks.item.${i + 1}`}
            >
              <Card className="shadow-card">
                <CardHeader className="pb-2">
                  <div className="flex items-start gap-2 justify-between">
                    <CardTitle className="text-base font-semibold">
                      {task.title}
                    </CardTitle>
                    <div className="flex gap-1.5 shrink-0">
                      <Badge
                        className={`text-xs ${categoryColor(task.category)}`}
                      >
                        {categoryLabel(task.category)}
                      </Badge>
                      <Badge className={`text-xs ${statusColor(task.status)}`}>
                        {statusLabel(task.status)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    {task.description}
                  </p>
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-display font-bold text-primary">
                      {formatPKR(task.reward)}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />{" "}
                      {formatDeadline(task.deadline)}
                    </p>
                  </div>

                  {/* Worker: submit proof for inProgress tasks */}
                  {isWorker &&
                    task.status === TaskStatus.inProgress &&
                    !task.proof && (
                      <div className="space-y-2">
                        <Textarea
                          data-ocid={`my_tasks.proof.textarea.${i + 1}`}
                          placeholder="Describe your work or paste a link as proof..."
                          value={proofTexts[task.id.toString()] ?? ""}
                          onChange={(e) =>
                            setProofTexts((prev) => ({
                              ...prev,
                              [task.id.toString()]: e.target.value,
                            }))
                          }
                          rows={3}
                        />
                        <Button
                          data-ocid={`my_tasks.submit_proof.button.${i + 1}`}
                          size="sm"
                          onClick={() => handleSubmitProof(task.id)}
                          disabled={submitProof.isPending}
                          className="w-full"
                        >
                          {submitProof.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                              Submitting...
                            </>
                          ) : (
                            "Submit Proof"
                          )}
                        </Button>
                      </div>
                    )}

                  {/* Worker: show submitted proof */}
                  {isWorker && task.proof && (
                    <div className="p-2 bg-secondary rounded-lg text-sm">
                      <p className="font-medium text-xs text-muted-foreground mb-1">
                        Submitted Proof:
                      </p>
                      <p>{task.proof}</p>
                    </div>
                  )}

                  {/* Client: show proof and approve button */}
                  {!isWorker &&
                    task.status === TaskStatus.inProgress &&
                    task.proof && (
                      <div className="space-y-2">
                        <div className="p-2 bg-secondary rounded-lg text-sm">
                          <p className="font-medium text-xs text-muted-foreground mb-1">
                            Worker&apos;s Proof:
                          </p>
                          <p>{task.proof}</p>
                        </div>
                        <Button
                          data-ocid={`my_tasks.approve.button.${i + 1}`}
                          size="sm"
                          onClick={() => handleApprove(task.id)}
                          disabled={approveCompletion.isPending}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          {approveCompletion.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                              Approving...
                            </>
                          ) : (
                            "\u2713 Approve Completion & Release Payment"
                          )}
                        </Button>
                      </div>
                    )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
