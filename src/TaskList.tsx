import TaskItem from "./TaskItem";
import type { Task } from "./types/task";
import type { TaskItemProps } from "./TaskItem";

type TaskListProps = Pick<
  TaskItemProps,
  "toggleTask" | "deleteTask" | "editTask"
> & { tasks: Task[] };

const TaskList = ({
  tasks,
  toggleTask,
  deleteTask,
  editTask,
}: TaskListProps): React.JSX.Element => {
  return (
    <ul className="task-list">
      {tasks.length === 0 && <li className="empty-state">Задач нет</li>}
      {tasks.map((item) => (
        <TaskItem
          key={item.id}
          item={item}
          toggleTask={toggleTask}
          deleteTask={deleteTask}
          editTask={editTask}
        />
      ))}
    </ul>
  );
};

export default TaskList;
