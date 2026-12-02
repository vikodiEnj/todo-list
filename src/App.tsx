import "./App.css";
import TaskList from "./features/tasks/TaskList";
import TaskInput from "./features/tasks/TaskInput";
import TaskFilter from "./features/filter/TaskFilter";
import Footer from "./features/tasks/Footer";
import {
  useGetTasksQuery,
  useAddTaskMutation,
  useDeleteTaskMutation,
  useToggleTaskMutation,
} from "./services/redevApi";
import { setFilter } from "./features/filter/filterSlice";
import { setSortOrder } from "./features/filter/sortSlice";
import { useAppDispatch, useAppSelector } from "./hooks/hooks";
import LoginForm from "./features/auth/LoginForm";
import { logout } from "./features/auth/authSlice";
import { Filter, SortOrder, Task } from "./types";
import { getErrorMessage } from "./services/getErrorMessage";

function App() {
  const token = useAppSelector((state) => state.auth.token);
  const {
    data: items = [],
    error: tasksError,
    isLoading,
    refetch,
  } = useGetTasksQuery(undefined, { skip: !token });
  const [addTask, { isLoading: isAdding, error: addError }] =
    useAddTaskMutation();
  const [deleteTask, { isLoading: isDeleting, error: deleteError }] =
    useDeleteTaskMutation();
  const [toggleTask, { isLoading: isToggling, error: toggleError }] =
    useToggleTaskMutation();

  const filter = useAppSelector((state) => state.filter);
  const sort = useAppSelector((state) => state.sort);

  const dispatch = useAppDispatch();

  const loading = isDeleting || isToggling;

  const error = tasksError || addError || deleteError || toggleError;

  const filteredTasks = items.filter((item) => {
    if (filter === "All") {
      return true;
    } else if (filter === "Active") {
      return !item.completed;
    } else {
      return item.completed;
    }
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sort === "newest") {
      return b.id - a.id;
    } else {
      return a.id - b.id;
    }
  });

  function handleLogout() {
    localStorage.removeItem("access_token");
    dispatch(logout());
  }

  function toggleTaskFn(id: Task["id"]) {
    toggleTask(id);
  }

  function deleteTaskFn(id: Task["id"]) {
    deleteTask(id);
  }

  function addTaskFn(title: Task["title"]) {
    addTask(title);
  }

  function setFilterFn(filter: Filter) {
    dispatch(setFilter(filter));
  }

  function setSortOrderFn(sort: SortOrder) {
    dispatch(setSortOrder(sort));
  }

  const leftTasks = items.filter((item) => !item.completed).length;

  if (!token) {
    return <LoginForm />;
  }

  return (
    <div className="app">
      <h1>Приветствую проверяющего</h1>
      <TaskInput addTask={addTaskFn} actionLoading={isAdding} />
      <TaskFilter
        filter={filter}
        setFilter={setFilterFn}
        sortOrder={sort}
        setSortOrder={setSortOrderFn}
      />
      {isLoading ? (
        <p className="loading-text">Загрузка...</p>
      ) : error ? (
        <div className="error-box">
          <p className="error-title">{getErrorMessage(error)}</p>
          <button onClick={refetch}>Обновить</button>
        </div>
      ) : (
        <TaskList
          totalCount={items.length}
          items={sortedTasks}
          toggleTask={toggleTaskFn}
          deleteTask={deleteTaskFn}
          actionLoading={loading}
        />
      )}
      <Footer leftTasks={leftTasks} />
      <button className="btn btn-clear" onClick={handleLogout}>
        Выйти
      </button>
    </div>
  );
}

export default App;
