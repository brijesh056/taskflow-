import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { HiOutlinePlus, HiOutlineTrash, HiOutlineXMark } from "react-icons/hi2";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const Team = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    api
      .get("/users")
      .then(({ data }) => setUsers(data))
      .finally(() => setLoading(false));
  };

  useEffect(fetchUsers, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/users/invite", form);
      toast.success(data.message, { duration: 6000 });
      setUsers((prev) => [data.user, ...prev]);
      setForm({ name: "", email: "" });
      setModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't add this member");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await api.put(`/users/${id}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role } : u)));
      toast.success("Role updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't update role");
    }
  };

  const handleRemove = async (id) => {
    if (!confirm("Remove this member from the team?")) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success("Member removed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't remove this member");
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Team</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{users.length} members</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <HiOutlinePlus size={18} /> Add member
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 uppercase border-b border-slate-100 dark:border-slate-800">
                <th className="py-3 px-5 font-medium">Member</th>
                <th className="py-3 px-5 font-medium">Email</th>
                <th className="py-3 px-5 font-medium">Role</th>
                <th className="py-3 px-5 font-medium">Joined</th>
                <th className="py-3 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-slate-50 dark:border-slate-800/60 last:border-0">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-brand-gradient flex items-center justify-center text-white text-[10px] font-semibold">
                        {u.name?.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {u.name} {u._id === currentUser?._id && <span className="text-xs text-slate-400">(you)</span>}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400">{u.email}</td>
                  <td className="py-3.5 px-5">
                    <select
                      value={u.role}
                      disabled={u._id === currentUser?._id}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 disabled:opacity-50"
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {u._id !== currentUser?._id && (
                      <button onClick={() => handleRemove(u._id)} className="text-slate-400 hover:text-red-500">
                        <HiOutlineTrash size={17} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-sm card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">Add team member</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <HiOutlineXMark size={20} />
              </button>
            </div>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Optional"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                  autoFocus
                />
              </div>
              <p className="text-xs text-slate-400">
                We'll create an account with a temporary password you can share with them.
              </p>
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? "Adding..." : "Add member"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;
