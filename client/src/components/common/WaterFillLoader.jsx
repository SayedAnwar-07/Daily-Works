export default function WaterFillLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#f5f5ef]">
      {/* Water Loader */}
      <div className="relative h-20 w-20 overflow-hidden rounded-full border-[3px] border-[#647746] bg-white shadow-md">
        {/* Water */}
        <div className="water-fill absolute inset-x-0 bottom-0 h-full bg-[#647746]" />

        {/* Shine */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/10 to-white/40" />
      </div>

      {/* Loading Text */}
      <div className="text-center">
        <h3 className="text-sm font-semibold tracking-wide text-[#647746]">
          Preparing your workspace
        </h3>
        <p className="mt-1 text-xs text-[#777b6a]">Please wait a moment...</p>
      </div>

      <style>{`
        .water-fill {
          animation: waterRise 2.2s ease-in-out infinite alternate;
          border-radius: 45% 45% 0 0;
        }

        @keyframes waterRise {
          from {
            height: 25%;
            border-radius: 45% 45% 0 0;
          }
          to {
            height: 85%;
            border-radius: 35% 55% 0 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .water-fill {
            animation: none;
            height: 65%;
          }
        }
      `}</style>
    </div>
  );
}
