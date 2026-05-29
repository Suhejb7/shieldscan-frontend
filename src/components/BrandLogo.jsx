export function BrandLogo({ className = "w-10 h-10" }) {
  return (
    <div
      className={`${className} shrink-0 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center`}
      style={{ boxShadow: "0 0 16px rgba(34, 211, 238, 0.3)" }}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="w-[58%] h-[58%]" fill="none">
        <path
          d="M12 3L4 7v5c0 5 3.5 9.5 8 11 4.5-1.5 8-6 8-11V7l-8-4z"
          stroke="#030712"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M9 12l2 2 4-4.5"
          stroke="#030712"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
