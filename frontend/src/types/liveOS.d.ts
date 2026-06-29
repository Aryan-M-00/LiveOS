import type {
  Constraint,
  ConstraintInput,
  EnergyPreference,
  Task,
  TaskInput,
  TaskStep,
} from "./planning";

type Session = {
  app: string;
  title: string;
  duration: number;
  category?: string;
  startTime?: string;
  endTime?: string;
};

type CurrentActivity = {
  app: string;
  title: string;
};

type LiveOSApi = {
  getSessions: () => Promise<Session[]>;
  onCurrentActivity: (callback: (data: CurrentActivity) => void) => void;

  getTasks: () => Promise<Task[]>;
  createTask: (task: TaskInput) => Promise<Task>;
  updateTask: (id: number, task: TaskInput) => Promise<Task>;
  deleteTask: (id: number) => Promise<void>;

  getTaskSteps: (taskId: number) => Promise<TaskStep[]>;
  createTaskStep: (taskId: number, title: string) => Promise<TaskStep>;
  updateTaskStep: (
    id: number,
    updates: Partial<Pick<TaskStep, "title" | "completed">>
  ) => Promise<TaskStep>;
  deleteTaskStep: (id: number) => Promise<void>;
  reorderTaskSteps: (
    taskId: number,
    orderedIds: number[]
  ) => Promise<TaskStep[]>;

  getConstraints: () => Promise<Constraint[]>;
  createConstraint: (constraint: ConstraintInput) => Promise<Constraint>;
  updateConstraint: (
    id: number,
    constraint: ConstraintInput
  ) => Promise<Constraint>;
  deleteConstraint: (id: number) => Promise<void>;

  getEnergyPreferences: () => Promise<EnergyPreference[]>;
  saveEnergyPreferences: (
    preferences: EnergyPreference[]
  ) => Promise<EnergyPreference[]>;
};

declare global {
  interface Window {
    liveOS: LiveOSApi;
  }
}

export {};
