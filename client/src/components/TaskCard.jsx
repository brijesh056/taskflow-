import { Draggable } from "@hello-pangea/dnd";
import { HiOutlineChatBubbleLeftEllipsis, HiOutlineCalendar } from "react-icons/hi2";

const PRIORITY_STYLES = {
  Low: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  Medium: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
  High: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
};

const TaskCard = ({ task, index, onClick }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.column !== "Done";

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`card p-3.5 cursor-pointer select-none transition-shadow ${
            snapshot.isDragging ? "shadow-card-hover rotate-1" : "hover:shadow-card-hover"
          }`}
        >
          {task.labels?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {task.labels.map((label) => (
                <span
                  key={label}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                >
                  {label}
                </span>
              ))}
            </div>
          )}

          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-snug">{task.title}</p>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority]}`}>
                {task.priority}
              </span>
              {task.dueDate && (
                <span className={`flex items-center gap-1 text-[10px] ${isOverdue ? "text-red-500 font-semibold" : "text-slate-400"}`}>
                  <HiOutlineCalendar size={12} />
                  {new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {task.comments?.length > 0 && (
                <span className="flex items-center gap-1 text-[10px] text-slate-400">
                  <HiOutlineChatBubbleLeftEllipsis size={13} />
                  {task.comments.length}
                </span>
              )}
              {task.assignedTo && (
                <div className="h-6 w-6 rounded-full bg-brand-gradient flex items-center justify-center text-white text-[9px] font-semibold" title={task.assignedTo.name}>
                  {task.assignedTo.name?.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
