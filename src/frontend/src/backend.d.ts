import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AdminStats {
    totalFees: bigint;
    activeTasks: bigint;
    userCount: bigint;
}
export interface Task {
    id: bigint;
    status: TaskStatus;
    client: Principal;
    reward: bigint;
    title: string;
    createTimestamp: bigint;
    description: string;
    deadline: bigint;
    category: TaskCategory;
    proof?: string;
    worker?: Principal;
    updateTimestamp: bigint;
}
export interface PaymentAccount {
    method: PaymentMethod;
    accountNumber: string;
    accountName: string;
}
export interface UserProfile {
    id: Principal;
    paymentMethod?: PaymentMethod;
    createTimestamp: bigint;
    role: UserRole;
    walletBalance: bigint;
    updateTimestamp: bigint;
}
export interface Transaction {
    id: bigint;
    transactionType: TransactionType;
    user: Principal;
    timestamp: bigint;
    amount: bigint;
}
export enum PaymentMethod {
    easypaisa = "easypaisa",
    jazzcash = "jazzcash"
}
export enum TaskCategory {
    data_entry = "data_entry",
    other = "other",
    design = "design",
    translation = "translation",
    survey = "survey",
    writing = "writing",
    testing = "testing"
}
export enum TaskStatus {
    cancelled = "cancelled",
    open = "open",
    completed = "completed",
    inProgress = "inProgress"
}
export enum TransactionType {
    fee = "fee",
    taskReward = "taskReward",
    deposit = "deposit",
    withdrawal = "withdrawal"
}
export enum UserRole {
    client = "client",
    worker = "worker"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    applyForTask(taskId: bigint): Promise<void>;
    approveTaskCompletion(taskId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    createTask(title: string, description: string, category: TaskCategory, reward: bigint, deadline: bigint): Promise<bigint>;
    deposit(amount: bigint): Promise<void>;
    getAdminStats(): Promise<AdminStats>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getOpenTasks(): Promise<Array<Task>>;
    getTask(taskId: bigint): Promise<Task>;
    getTransactionHistory(user: Principal): Promise<Array<Transaction>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    savePaymentAccount(method: PaymentMethod, accountNumber: string, accountName: string): Promise<void>;
    getCallerPaymentAccount(): Promise<PaymentAccount | null>;
    submitTaskProof(taskId: bigint, proof: string): Promise<void>;
    withdraw(amount: bigint): Promise<void>;
}
