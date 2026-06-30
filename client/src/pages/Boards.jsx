import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiOutlinePlus, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BoardCard from "../components/BoardCard";
import CreateBoardModal from "../components/CreateBoardModal";
import Loader from "../components/Loader";

const Boards = () => {
  const { user } = useAuth();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const fetchBoards = () => {
    setLoading(true);
    api
      .get("/boards")
      .then(({ data }) => setBoards(data))
      .finally(() => setLoading(false));
  };

  useEffect(fetchBoards, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this board and all of its tasks? This can't be undone.")) return;
    try {
      await api.delete(`/boards/${id}`);
      setBoards((prev) => prev.filter((b) => b._id !== id));
      toast.success("Board deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't delete the board");
    }
  };

  const filtered = boards.filter((b) => b.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Loader fullScreen />;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Boards</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {boards.length} board{boards.length !== 1 && "s"} total
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search boards..."
              className="input-field pl-9 w-48 sm:w-60"
            />
          </div>
          {user?.role === "admin" && (
            <button onClick={() => setModalOpen(true)} className="btn-primary shrink-0">
              <HiOutlinePlus size={18} />
              <span className="hidden sm:inline">New board</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500 dark:text-slate-400">
            {boards.length === 0
              ? user?.role === "admin"
                ? "No boards yet — create your first one to get started."
                : "You haven't been added to any boards yet."
              : "No boards match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((board, i) => (
            <BoardCard key={board._id} board={board} index={i} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <CreateBoardModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(board) => setBoards((prev) => [{ ...board, taskCount: 0, progress: 0 }, ...prev])}
      />
    </div>
  );
};

export default Boards;
