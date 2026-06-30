import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineViewColumns,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
  HiOutlineUserGroup,
} from "react-icons/hi2";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const COLORS = ["#6366F1", "#8B5CF6", "#06B6D4", "#F59E0B", "#10B981"];

const StatCard = ({ icon: Icon, label, value, accent, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className="card p-5 flex items-center gap-4"
  >
    <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-800 dark:text-white leading-none">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/users/dashboard-stats")
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  const barData = Object.entries(stats?.columnCounts || {}).map(([column, count]) => ({
    column,
    count,
  }));

  const pieData = [
    { name: "Completed", value: stats?.completed || 0 },
    { name: "Pending", value: stats?.pending || 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">
          Welcome back, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here's what's happening across your boards.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <StatCard icon={HiOutlineViewColumns} label="Total boards" value={stats?.totalBoards ?? 0} accent="bg-primary" delay={0.0} />
        <StatCard icon={HiOutlineCheckCircle} label="Tasks completed" value={stats?.completed ?? 0} accent="bg-emerald-500" delay={0.05} />
        <StatCard icon={HiOutlineClock} label="Pending tasks" value={stats?.pending ?? 0} accent="bg-secondary" delay={0.1} />
        <StatCard icon={HiOutlineExclamationTriangle} label="Overdue" value={stats?.overdue ?? 0} accent="bg-amber-500" delay={0.15} />
        <StatCard icon={HiOutlineUserGroup} label="Team members" value={stats?.totalMembers ?? 0} accent="bg-accent" delay={0.2} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-4">Tasks by column</h2>
          {barData.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">No tasks yet — create a board to get started.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis dataKey="column" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 16px rgba(0,0,0,0.1)" }}
                />
                <Bar dataKey="count" fill="#6366F1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-4">Completion split</h2>
          {(stats?.totalTasks ?? 0) === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="flex justify-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Completed</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-secondary" /> Pending</span>
          </div>
        </div>
      </div>

      <div className="card p-5 mt-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200">Recent activity</h2>
          <Link to="/boards" className="text-sm text-primary font-medium hover:underline">
            View all boards
          </Link>
        </div>
        {stats?.recentTasks?.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">Nothing here yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats?.recentTasks?.map((task) => (
              <li key={task._id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{task.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{task.board?.title} • {task.column}</p>
                </div>
                {task.assignedTo && (
                  <div className="h-7 w-7 rounded-full bg-brand-gradient flex items-center justify-center text-white text-[10px] font-semibold shrink-0">
                    {task.assignedTo.name?.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
