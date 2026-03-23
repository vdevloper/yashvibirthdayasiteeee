"use client";

export default function ChatBubble() {
  return (
    <div className="relative w-full mx-auto">
      {/* WhatsApp-style received bubble */}
      <div
        className="relative px-4 py-3 rounded-2xl rounded-tl-none text-sm leading-relaxed font-sans"
        style={{
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow:
            "0 0 32px rgba(240, 180, 140, 0.18), 0 0 8px rgba(240,180,140,0.08)",
          color: "#f0e8e0",
          backdropFilter: "blur(8px)",
        }}
      >
        {/* Tail */}
        <div
          className="absolute -left-2 top-0 w-3 h-3"
          style={{
            background: "rgba(255,255,255,0.08)",
            clipPath: "polygon(100% 0, 100% 100%, 0 0)",
          }}
        />

        <p className="text-[15px] leading-relaxed text-[#f0e8e0]">
          Happiest birthday 🎉🎊 hope you got everything which you want 🎉🎊🎊🎉 lots of love and best wishes 🎀
        </p>

        <div className="flex justify-end mt-1">
          <span className="text-[11px] text-[#a09080]">delivered</span>
        </div>
      </div>
    </div>
  );
}
