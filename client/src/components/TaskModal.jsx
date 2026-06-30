import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { HiOutlineXMark, HiOutlineTrash, HiOutlinePaperAirplane } from "react-icons/hi2";
import api from "../services/api";

const PRIORITIES = ["Low", "Medium", "High"];

const emptyTask = {
  title: "",
  description: "",
  priority: "Medium",
  dueDate: "",
  assignedTo: "",
  labels: [],
};

// Handles both creating a brand-new task (task=null) and editing an existing one
const TaskModal = ({ open, onClose, task, board, defaultColumn, members, onSaved, onDeleted }) => {
  const [form, setForm] = useState(emptyTask);
  const [labelInput, setLabelInput] = useState("");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        assignedTo: task.assignedTo?._id || "",
        labels: task.labels || [],
      });
    } else {
      setForm(emptyTask);
    }
    setComment("");
  }, [task, open]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, assignedTo: form.assignedTo || null };
      if (task) {
        const { data } = await api.put(`/tasks/${task._id}`, payload);
        onSaved(data);
        toast.success("Task updated");
      } else {
        const { data } = await api.post("/tasks", { ...payload, board, column: defaultColumn });
        onSaved(data);
        toast.success("Task created");
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't save the task");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      onDeleted(task._id);
      toast.success("Task deleted");
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't delete the task");
    }
  };

  const handleAddLabel = (e) => {
    e.preventDefault();
    const val = labelInput.trim();
    if (val && !form.labels.includes(val)) {
      setForm((f) => ({ ...f, labels: [...f.labels, val] }));
    }
    setLabelInput("");
  };

  const handlePostComment = async () => {
    if (!comment.trim()) return;
    try {
      const { data } = await api.post(`/tasks/${task._id}/comments`, { message: comment });
      onSaved({ ...task, comments: data });
      setComment("");
    } catch {
      toast.error("Couldn't post comment");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-lg card p-6 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">
                {task ? "Edit task" : "New task"}
              </h3>
              <div className="flex items-center gap-2">
                {task && (
                  <button onClick={handleDelete} className="text-slate-400 hover:text-red-500">
                    <HiOutlineTrash size={18} />
                  </button>
                )}
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                  <HiOutlineXMark size={20} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="input-field resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="input-field"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Due date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Assignee</label>
                <select
                  value={form.assignedTo}
                  onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                  className="input-field"
                >
                  <option value="">Unassigned</option>
                  {members?.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Labels</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {form.labels.map((label) => (
                    <span
                      key={label}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary flex items-center gap-1.5"
                    >
                      {label}
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, labels: f.labels.filter((l) => l !== label) }))}
                      >
                        <HiOutlineXMark size={12} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={labelInput}
                    onChange={(e) => setLabelInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddLabel(e)}
                    placeholder="Add a label and press Enter"
                    className="input-field"
                  />
                </div>
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? "Saving..." : task ? "Save changes" : "Create task"}
              </button>
            </form>

            {task && (
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
                  Comments {task.comments?.length > 0 && `(${task.comments.length})`}
                </h4>
                <div className="space-y-3 max-h-40 overflow-y-auto mb-3">
                  {task.comments?.length === 0 && (
                    <p className="text-xs text-slate-400">No comments yet.</p>
                  )}
                  {task.comments?.map((c) => (
                    <div key={c._id} className="flex gap-2.5">
                      <div className="h-7 w-7 rounded-full bg-brand-gradient flex items-center justify-center text-white text-[10px] font-semibold shrink-0">
                        {c.user?.name?.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2 text-sm flex-1">
                        <p className="font-medium text-slate-700 dark:text-slate-200 text-xs">{c.user?.name}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{c.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePostComment()}
                    placeholder="Write a comment..."
                    className="input-field"
                  />
                  <button onClick={handlePostComment} className="btn-secondary px-3.5">
                    <HiOutlinePaperAirplane size={16} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TaskModal;
