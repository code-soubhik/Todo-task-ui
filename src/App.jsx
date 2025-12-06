import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import Task from "./components/Task";
import "./App.css";

const PAGE_SIZE = 3
function App() {
  const [taskData, setTaskData] = useState([]);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [taskCount, setTaskCount] = useState(0);
  const [visibleTasks, setVisibleTasks] = useState(PAGE_SIZE);

  const inputRef = useRef(null);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem('task')) || [];
    setTaskData(data);
  },[])

  const tasksToRender = taskData
    .slice()
    .sort((a, b) => new Date(b.id) - new Date(a.id))
    .slice(0, visibleTasks);

  const handleLoadMore = () => {
    setVisibleTasks(prev => prev + PAGE_SIZE);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputRef.current.value.trim()) {
      alert("Task is empty!");
      return;
    }
    const task = { id: new Date().toISOString(), todo: inputRef.current.value };
    handleAdd(task);
    inputRef.current.value = "";
  };


  const handleAdd = (task, { record = true, clearRedo = true } = {}) => {
    setTaskData((prev) => [...prev, task]);
    if (record) {
      setHistory((prev) => [...prev, { action: "add", task }]);
    }
    if (clearRedo) {
      setRedoStack([]);
    }
    setTaskCount((p) => p + 1);
  };

  const handleDelete = (task, { record = true, clearRedo = true } = {}) => {
    setTaskData((prev) => prev.filter((t) => t.id !== task.id));
    if (record) {
      setHistory((prev) => [...prev, { action: "delete", task }]);
    }
    if (clearRedo) {
      setRedoStack([]);
    }
    setTaskCount((p) => p - 1);
  };

  const handleUndo = () => {
    if (history.length === 0) return;

    const last = history[history.length - 1];

    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
    if (last.action === "add") {
      handleDelete(last.task, { record: false, clearRedo: false });
    } else if (last.action === "delete") {
      handleAdd(last.task, { record: false, clearRedo: false });
    }
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;

    const redoAction = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    if (redoAction.action === "add") {
      handleAdd(redoAction.task, { record: true, clearRedo: false });
    } else if (redoAction.action === "delete") {
      handleDelete(redoAction.task, { record: true, clearRedo: false });
    }
  };

  return (
    <>
      <Header />
      <form onSubmit={handleSubmit} className="px-2 mt-4 input-group mb-3 flex gap-5">
        <input type="text" ref={inputRef} className="form-control" placeholder="Enter a task..." />
        <button className="btn-outline-secondary" style={{ width: "20%" }} type="submit">Add</button>
      </form>

      <div style={{ width: "100%", height: "65vh", overflowY: "scroll" }}>
        {tasksToRender.length ? (
          tasksToRender.map((task, i) => <Task key={task.id + i} task={task} handleDelete={() => handleDelete(task)} />)
        ) : (
          <div style={{ width: "100%", minHeight: "70vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <p style={{ fontSize: "1.5rem" }}>Add Your First Task</p>
          </div>
        )}
      </div>

      <div>
        <div className="d-flex gap-2 mt-2 w-100 p-2">
          <div className="d-flex gap-2 w-100">
            <button className="btn btn-secondary" disabled={history.length <= 0} style={{ width: "20%" }} onClick={handleUndo}>Undo</button>
            <button className="btn btn-secondary" disabled={redoStack.length <= 0} style={{ width: "20%" }} onClick={handleRedo}>Redo</button>
            <button className="btn btn-secondary" style={{ width: "20%" }} onClick={() => {
              window.localStorage.setItem("task", JSON.stringify(taskData));
              alert("Saved Successfully")
              }}>Save</button>
          </div>
          <button className="btn btn-secondary" style={{ width: "15%" }} disabled={visibleTasks >= taskData.length} onClick={handleLoadMore} >Load More</button>
        </div>
        <p>Task Count: {taskCount}</p>
      </div>
    </>
  );
}

export default App;
