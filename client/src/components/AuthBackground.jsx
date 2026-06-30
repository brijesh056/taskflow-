// Animated gradient blobs used behind the login/register split-screen panel
const AuthBackground = () => (
  <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-primary via-secondary to-accent">
    <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/20 blur-3xl animate-blob" />
    <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-accent/30 blur-3xl animate-blob [animation-delay:4s]" />
    <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-secondary/30 blur-3xl animate-blob [animation-delay:8s]" />
    <div
      className="absolute inset-0 opacity-[0.07]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
        backgroundSize: "28px 28px",
      }}
    />
  </div>
);

export default AuthBackground;
