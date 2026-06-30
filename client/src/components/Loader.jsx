const Loader = ({ fullScreen = false, size = "md" }) => {
  const sizeClasses = { sm: "h-4 w-4 border-2", md: "h-8 w-8 border-2", lg: "h-12 w-12 border-3" };

  const spinner = (
    <div
      className={`${sizeClasses[size]} rounded-full border-primary/30 border-t-primary animate-spin`}
    />
  );

  if (!fullScreen) return spinner;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      {spinner}
    </div>
  );
};

export default Loader;
