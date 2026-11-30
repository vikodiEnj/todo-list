import type { Task } from "../../types";
import TaskItem from "./TaskItem";
import type { TaskItemProps } from "./TaskItem";

type TaskListProps = Pick<
  TaskItemProps,
  "toggleTask" | "deleteTask" | "actionLoading"
> & { items: Task[]; totalCount: number };

const TaskList = ({
  totalCount,
  items,
  toggleTask,
  deleteTask,
  actionLoading,
}: TaskListProps): React.JSX.Element => {
  if (totalCount === 0) {
    return <p className="empty-state">Задач пока нет, добавьте первую</p>;
  }

  if (items.length === 0) {
    return <p className="empty-state">В этом фильтре задач нет</p>;
  }
  return (
    <ul className="task-list">
      {items.map((item) => (
        <TaskItem
          key={item.id}
          item={item}
          toggleTask={toggleTask}
          deleteTask={deleteTask}
          actionLoading={actionLoading}
        />
      ))}
    </ul>
  );
};

export default TaskList;
