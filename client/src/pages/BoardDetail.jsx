import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import toast from "react-hot-toast";
import { HiOutlineArrowLeft, HiOutlinePlus } from "react-icons/hi2";
import api from "../services/api";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import Loader from "../components/Loader";

const BoardDetail = () => {
  const { id } = useParams();
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalState, setModalState] = useState({ open: false, task: null, column: null });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [boardRes, tasksRes] = await Promise.all([
        api.get(`/boards/${id}`),
        api.get(`/tasks?board=${id}`),
      ]);
      setBoard(boardRes.data);
      setTasks(tasksRes.data);
    } catch {
      toast.error("Couldn't load this board");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Group tasks by column, in their stored order
  const tasksByColumn = useMemo(() => {
    const grouped = {};
    (board?.columns || []).forEach((col) => (grouped[col] = []));
    tasks.forEach((t) => {
      if (!grouped[t.column]) grouped[t.column] = [];
      grouped[t.column].push(t);
    });
    Object.keys(grouped).forEach((col) => grouped[col].sort((a, b) => a.order - b.order));
    return grouped;
  }, [tasks, board]);

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const destCol = destination.droppableId;

    // Optimistically update local state so the drag feels instant
    const updated = [...tasks];
    const movedTaskIdx = updated.findIndex((t) => t._id === draggableId);
    const movedTask = { ...updated[movedTaskIdx], column: destCol };

    const withoutMoved = updated.filter((t) => t._id !== draggableId);
    const destTasks = withoutMoved.filter((t) => t.column === destCol).sort((a, b) => a.order - b.order);
    destTasks.splice(destination.index, 0, movedTask);
    destTasks.forEach((t, i) => (t.order = i));

    const others = withoutMoved.filter((t) => t.column !== destCol);
    setTasks([...others, ...destTasks]);

    try {
      await api.put(`/tasks/${draggableId}`, { column: destCol, order: destination.index });
    } catch {
      toast.error("Couldn't save that move — refreshing");
      fetchData();
    }
  };

  const handleTaskSaved = (savedTask) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t._id === savedTask._id);
      return exists ? prev.map((t) => (t._id === savedTask._id ? savedTask : t)) : [...prev, savedTask];
    });
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  if (loading) return <Loader fullScreen />;
  if (!board) return null;

  return (
    <div className="max-w-[1600px] mx-auto">
      <Link to="/boards" className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-primary mb-4">
        <HiOutlineArrowLeft size={15} /> Back to boards
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">{board.title}</h1>
          {board.description && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{board.description}</p>
          )}
        </div>
        <div className="flex -space-x-2">
          {board.members?.map((m) => (
            <div
              key={m._id}
              title={m.name}
              className="h-8 w-8 rounded-full bg-brand-gradient border-2 border-white dark:border-slate-950 flex items-center justify-center text-white text-[10px] font-semibold"
            >
              {m.name?.slice(0, 2).toUpperCase()}
            </div>
          ))}
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {board.columns.map((column) => (
            <Droppable droppableId={column} key={column}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`w-72 shrink-0 rounded-2xl p-3 transition-colors ${
                    snapshot.isDraggingOver ? "bg-primary/5" : "bg-slate-100/70 dark:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      {column}
                      <span className="ml-1.5 text-xs font-normal text-slate-400">
                        {tasksByColumn[column]?.length || 0}
                      </span>
                    </h3>
                    <button
                      onClick={() => setModalState({ open: true, task: null, column })}
                      className="text-slate-400 hover:text-primary"
                    >
                      <HiOutlinePlus size={17} />
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5 min-h-[40px]">
                    {tasksByColumn[column]?.map((task, index) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        index={index}
                        onClick={() => setModalState({ open: true, task, column })}
                      />
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      <TaskModal
        open={modalState.open}
        onClose={() => setModalState({ open: false, task: null, column: null })}
        task={modalState.task}
        board={id}
        defaultColumn={modalState.column}
        members={board.members}
        onSaved={handleTaskSaved}
        onDeleted={handleTaskDeleted}
      />
    </div>
  );
};

export default BoardDetail;
