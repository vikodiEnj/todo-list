import "./App.css";
import TaskList from "./TaskList";
import TaskInput from "./TaskInput";
import TaskFilter from "./TaskFilter";
import Footer from "./Footer";
import { useEffect } from "react";
import { useAppSelector, useAppDispatch } from "./redux/hooks";
import {
  addTaskAction,
  deleteTaskAction,
  toggleTaskAction,
  editTaskAction,
  clearCompletedAction,
  setSortOrderAction,
  setFilterAction,
} from "./redux/actions";
import type { Filter, Sort, Task } from "./types/task";

function App(): React.JSX.Element {
  const tasks = useAppSelector((state) => state.tasks);
  const filter = useAppSelector((state) => state.filter);
  const sort = useAppSelector((state) => state.sort);

  const dispatch = useAppDispatch();

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = tasks.filter((item) => {
    if (filter === "All") {
      return true;
    } else if (filter === "Active") {
      return item.isComplete === false;
    } else {
      return item.isComplete === true;
    }
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sort === "newest") {
      return b.id - a.id;
    } else {
      return a.id - b.id;
    }
  });

  function toggleTask(id: Task["id"]) {
    dispatch(toggleTaskAction(id));
  }

  function deleteTask(id: Task["id"]) {
    dispatch(deleteTaskAction(id));
  }

  function addTask(text: Task["text"]) {
    dispatch(addTaskAction(text));
  }

  function editTask(id: Task["id"], newText: Task["text"]) {
    dispatch(editTaskAction(id, newText));
  }

  function clearCompleted() {
    dispatch(clearCompletedAction());
  }

  function setFilter(filter: Filter) {
    dispatch(setFilterAction(filter));
  }

  function setSortOrder(sort: Sort) {
    dispatch(setSortOrderAction(sort));
  }

  const leftTasks = tasks.filter((item) => item.isComplete === false).length;

  return (
    <div className="app">
      <h1>Приветствую проверяющего</h1>
      <TaskInput addTask={addTask} />
      <TaskFilter
        filter={filter}
        setFilter={setFilter}
        sortOrder={sort}
        setSortOrder={setSortOrder}
      />
      <TaskList
        tasks={sortedTasks}
        toggleTask={toggleTask}
        deleteTask={deleteTask}
        editTask={editTask}
      />
      <Footer clearCompleted={clearCompleted} leftTasks={leftTasks} />
    </div>
  );
}

export default App;
