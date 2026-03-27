import Order "mo:core/Order";
import List "mo:core/List";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module Task {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      Nat.compare(task1.id, task2.id);
    };
  };

  module Transaction {
    public func compare(transaction1 : Transaction, transaction2 : Transaction) : Order.Order {
      Nat.compare(transaction1.id, transaction2.id);
    };
  };

  public type TaskCategory = {
    #data_entry;
    #translation;
    #survey;
    #design;
    #writing;
    #testing;
    #other;
  };

  public type TaskStatus = {
    #open;
    #inProgress;
    #completed;
    #cancelled;
  };

  public type Task = {
    id : Nat;
    title : Text;
    description : Text;
    category : TaskCategory;
    reward : Nat;
    deadline : Int;
    client : Principal;
    worker : ?Principal;
    status : TaskStatus;
    proof : ?Text;
    createTimestamp : Int;
    updateTimestamp : Int;
  };

  public type UserRole = {
    #client;
    #worker;
  };

  public type PaymentMethod = {
    #easypaisa;
    #jazzcash;
  };

  public type PaymentAccount = {
    method : PaymentMethod;
    accountNumber : Text;
    accountName : Text;
  };

  public type UserProfile = {
    id : Principal;
    role : UserRole;
    walletBalance : Nat;
    paymentMethod : ?PaymentMethod;
    createTimestamp : Int;
    updateTimestamp : Int;
  };

  public type TransactionType = {
    #deposit;
    #withdrawal;
    #taskReward;
    #fee;
  };

  public type Transaction = {
    id : Nat;
    user : Principal;
    amount : Nat;
    transactionType : TransactionType;
    timestamp : Int;
  };

  public type AdminStats = {
    totalFees : Nat;
    activeTasks : Nat;
    userCount : Nat;
  };

  var nextTaskId = 1;
  var nextTransactionId = 1;
  var totalPlatformFees = 0;

  let users = Map.empty<Principal, UserProfile>();
  let tasks = Map.empty<Nat, Task>();
  let transactions = Map.empty<Principal, List.List<Transaction>>();
  let paymentAccounts = Map.empty<Principal, PaymentAccount>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func getUserInternal(caller : Principal, user : Principal) : UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access user profiles");
    };

    switch (users.get(user)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User not found") };
    };
  };

  func getTaskInternal(taskId : Nat) : Task {
    switch (tasks.get(taskId)) {
      case (?task) { task };
      case (null) { Runtime.trap("Task not found") };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    users.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    users.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    users.add(caller, profile);
  };

  public shared ({ caller }) func createTask(title : Text, description : Text, category : TaskCategory, reward : Nat, deadline : Int) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create tasks");
    };

    let clientProfile = getUserInternal(caller, caller);
    if (clientProfile.role != #client) {
      Runtime.trap("Only clients can create tasks");
    };

    if (clientProfile.walletBalance < reward) {
      Runtime.trap("Insufficient balance to create task");
    };

    let updatedClientProfile : UserProfile = {
      id = clientProfile.id;
      role = clientProfile.role;
      walletBalance = clientProfile.walletBalance - reward;
      paymentMethod = clientProfile.paymentMethod;
      createTimestamp = clientProfile.createTimestamp;
      updateTimestamp = Time.now();
    };
    users.add(caller, updatedClientProfile);

    let taskId = nextTaskId;
    nextTaskId += 1;

    let task : Task = {
      id = taskId;
      title;
      description;
      category;
      reward;
      deadline;
      client = caller;
      worker = null;
      status = #open;
      proof = null;
      createTimestamp = Time.now();
      updateTimestamp = Time.now();
    };

    tasks.add(taskId, task);
    taskId;
  };

  public query ({ caller }) func getTask(taskId : Nat) : async Task {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view tasks");
    };
    getTaskInternal(taskId);
  };

  public query ({ caller }) func getOpenTasks() : async [Task] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can browse tasks");
    };
    let allTasks = tasks.values().toArray();
    allTasks.filter<Task>(func(task : Task) : Bool {
      task.status == #open;
    });
  };

  public shared ({ caller }) func applyForTask(taskId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can apply for tasks");
    };

    let workerProfile = getUserInternal(caller, caller);
    if (workerProfile.role != #worker) {
      Runtime.trap("Only workers can apply for tasks");
    };

    let task = getTaskInternal(taskId);
    if (task.status != #open) {
      Runtime.trap("Task is not open for applications");
    };

    if (task.client == caller) {
      Runtime.trap("Clients cannot apply to their own tasks");
    };

    let updatedTask : Task = {
      id = task.id;
      title = task.title;
      description = task.description;
      category = task.category;
      reward = task.reward;
      deadline = task.deadline;
      client = task.client;
      worker = ?caller;
      status = #inProgress;
      proof = task.proof;
      createTimestamp = task.createTimestamp;
      updateTimestamp = Time.now();
    };

    tasks.add(taskId, updatedTask);
  };

  public shared ({ caller }) func submitTaskProof(taskId : Nat, proof : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit task proof");
    };

    let task = getTaskInternal(taskId);
    switch (task.worker) {
      case (?worker) {
        if (worker != caller) {
          Runtime.trap("You are not assigned to this task");
        };
      };
      case (null) { Runtime.trap("Task has no assigned worker") };
    };

    if (task.status != #inProgress) {
      Runtime.trap("Task is not in progress");
    };

    let updatedTask : Task = {
      id = task.id;
      title = task.title;
      description = task.description;
      category = task.category;
      reward = task.reward;
      deadline = task.deadline;
      client = task.client;
      worker = task.worker;
      status = #inProgress;
      proof = ?proof;
      createTimestamp = task.createTimestamp;
      updateTimestamp = Time.now();
    };

    tasks.add(taskId, updatedTask);
  };

  public shared ({ caller }) func approveTaskCompletion(taskId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can approve task completion");
    };

    let task = getTaskInternal(taskId);
    if (task.client != caller) {
      Runtime.trap("Only the client can approve task completion");
    };

    if (task.status != #inProgress) {
      Runtime.trap("Task is not in progress");
    };

    let updatedTask : Task = {
      id = task.id;
      title = task.title;
      description = task.description;
      category = task.category;
      reward = task.reward;
      deadline = task.deadline;
      client = task.client;
      worker = task.worker;
      status = #completed;
      proof = task.proof;
      createTimestamp = task.createTimestamp;
      updateTimestamp = Time.now();
    };
    tasks.add(taskId, updatedTask);

    switch (task.worker) {
      case (?worker) {
        let fee = task.reward / 10;
        let netReward = task.reward - fee;
        totalPlatformFees += fee;

        switch (users.get(worker)) {
          case (?workerProfile) {
            let updatedWorkerProfile : UserProfile = {
              id = workerProfile.id;
              role = workerProfile.role;
              walletBalance = workerProfile.walletBalance + netReward;
              paymentMethod = workerProfile.paymentMethod;
              createTimestamp = workerProfile.createTimestamp;
              updateTimestamp = Time.now();
            };
            users.add(worker, updatedWorkerProfile);

            let rewardTransactionId = nextTransactionId;
            nextTransactionId += 1;

            let rewardTransaction : Transaction = {
              id = rewardTransactionId;
              user = worker;
              amount = netReward;
              transactionType = #taskReward;
              timestamp = Time.now();
            };

            let workerTransactions = switch (transactions.get(worker)) {
              case (?t) { t };
              case (null) { List.empty<Transaction>() };
            };
            workerTransactions.add(rewardTransaction);
            transactions.add(worker, workerTransactions);

            let feeTransactionId = nextTransactionId;
            nextTransactionId += 1;

            let feeTransaction : Transaction = {
              id = feeTransactionId;
              user = worker;
              amount = fee;
              transactionType = #fee;
              timestamp = Time.now();
            };

            workerTransactions.add(feeTransaction);
            transactions.add(worker, workerTransactions);
          };
          case (null) { Runtime.trap("Worker profile not found") };
        };
      };
      case (null) { Runtime.trap("Task has no assigned worker") };
    };
  };

  public shared ({ caller }) func deposit(amount : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can deposit funds");
    };

    let userProfile = getUserInternal(caller, caller);

    let updatedProfile : UserProfile = {
      id = userProfile.id;
      role = userProfile.role;
      walletBalance = userProfile.walletBalance + amount;
      paymentMethod = userProfile.paymentMethod;
      createTimestamp = userProfile.createTimestamp;
      updateTimestamp = Time.now();
    };

    users.add(caller, updatedProfile);

    let transactionId = nextTransactionId;
    nextTransactionId += 1;

    let transaction : Transaction = {
      id = transactionId;
      user = caller;
      amount;
      transactionType = #deposit;
      timestamp = Time.now();
    };

    let userTransactions = switch (transactions.get(caller)) {
      case (?t) { t };
      case (null) { List.empty<Transaction>() };
    };
    userTransactions.add(transaction);
    transactions.add(caller, userTransactions);
  };

  public shared ({ caller }) func withdraw(amount : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can withdraw funds");
    };

    let userProfile = getUserInternal(caller, caller);
    if (userProfile.walletBalance < amount) {
      Runtime.trap("Insufficient balance");
    };

    let updatedProfile : UserProfile = {
      id = userProfile.id;
      role = userProfile.role;
      walletBalance = userProfile.walletBalance - amount;
      paymentMethod = userProfile.paymentMethod;
      createTimestamp = userProfile.createTimestamp;
      updateTimestamp = Time.now();
    };

    users.add(caller, updatedProfile);

    let transactionId = nextTransactionId;
    nextTransactionId += 1;

    let transaction : Transaction = {
      id = transactionId;
      user = caller;
      amount;
      transactionType = #withdrawal;
      timestamp = Time.now();
    };

    let userTransactions = switch (transactions.get(caller)) {
      case (?t) { t };
      case (null) { List.empty<Transaction>() };
    };
    userTransactions.add(transaction);
    transactions.add(caller, userTransactions);
  };

  public query ({ caller }) func getTransactionHistory(user : Principal) : async [Transaction] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own transaction history");
    };

    switch (transactions.get(user)) {
      case (?userTransactions) {
        userTransactions.toArray();
      };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getAdminStats() : async AdminStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view stats");
    };

    let activeTasks = tasks.values().toArray().filter(
      func(task : Task) : Bool {
        task.status == #open or task.status == #inProgress;
      },
    ).size();

    {
      totalFees = totalPlatformFees;
      activeTasks = activeTasks;
      userCount = users.size();
    };
  };
};