import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineUserGroup, HiOutlineClipboardDocumentList, HiOutlineTrash } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";

const BoardCard = ({ board, onDelete, index }) => {
  const { user } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Link
        to={`/boards/${board._id}`}
        className="card group block p-5 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gradient" />

        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-slate-800 dark:text-white truncate pr-2">{board.title}</h3>
          {user?.role === "admin" && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onDelete(board._id);
              }}
              className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            >
              <HiOutlineTrash size={17} />
            </button>
          )}
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 min-h-[2.5rem]">
          {board.description || "No description yet."}
        </p>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Progress</span>
            <span>{board.progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-brand-gradient rounded-full transition-all"
              style={{ width: `${board.progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <HiOutlineClipboardDocumentList size={15} />
            {board.taskCount} tasks
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <HiOutlineUserGroup size={15} />
            {board.members?.length || 0}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default BoardCard;
