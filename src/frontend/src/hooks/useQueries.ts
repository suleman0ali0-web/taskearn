import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AdminStats,
  PaymentAccount,
  Task,
  TaskCategory,
  Transaction,
  UserProfile,
} from "../backend.d";
import { PaymentMethod, UserRole } from "../backend.d";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetOpenTasks() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<Task[]>({
    queryKey: ["openTasks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOpenTasks();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetTransactionHistory(user: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<Transaction[]>({
    queryKey: ["transactions", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return [];
      return actor.getTransactionHistory(user);
    },
    enabled: !!actor && !actorFetching && !!user,
  });
}

export function useGetAdminStats() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<AdminStats>({
    queryKey: ["adminStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getAdminStats();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useSavePaymentAccount() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      method: PaymentMethod;
      accountNumber: string;
      accountName: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await (actor as any).savePaymentAccount(
        params.method,
        params.accountNumber,
        params.accountName,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useCreateTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      description: string;
      category: TaskCategory;
      reward: bigint;
      deadline: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createTask(
        params.title,
        params.description,
        params.category,
        params.reward,
        params.deadline,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["openTasks"] });
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useApplyForTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.applyForTask(taskId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["openTasks"] });
    },
  });
}

export function useSubmitTaskProof() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      taskId,
      proof,
    }: { taskId: bigint; proof: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.submitTaskProof(taskId, proof);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["openTasks"] });
    },
  });
}

export function useApproveTaskCompletion() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.approveTaskCompletion(taskId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["openTasks"] });
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useDeposit() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (amount: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deposit(amount);
    },
    onSuccess: (_, __, _ctx) => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useWithdraw() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (amount: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.withdraw(amount);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useGetCallerPaymentAccount() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<PaymentAccount | null>({
    queryKey: ["callerPaymentAccount"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).getCallerPaymentAccount();
    },
    enabled: !!actor && !actorFetching,
  });
}

export { PaymentMethod, UserRole };
