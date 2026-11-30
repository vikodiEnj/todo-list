export type Task = {
  id: number;
  text: string;
  isComplete: boolean;
};

export type Filter = "Active" | "Completed" | "All";

export type Sort = "newest" | "oldest";
