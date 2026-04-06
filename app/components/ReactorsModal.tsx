"use client";

import { useGetReactionsQuery } from "@/src/redux/features/reaction/reactionApi";

const REACTIONS = [
  { key: "thumbs_up", emoji: "👍", label: "Like" },
  { key: "love", emoji: "❤️", label: "Love" },
  { key: "care", emoji: "🥰", label: "Care" },
  { key: "haha", emoji: "😂", label: "Haha" },
  { key: "angry", emoji: "😡", label: "Angry" },
];

export default function ReactorsModal({
  targetId,
  onClose,
}: {
  targetId: string;
  onClose: () => void;
}) {
  const { data, isLoading } = useGetReactionsQuery({
    targetType: "post",
    targetId,
  });

  console.log(data);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const reactions = (data as any)?.reactions || [];

  return (
    <div
      className="_react_modal_overlay"
      onClick={onClose}
      style={{ zIndex: 9999 }}
    >
      <div
        className="_react_modal_box"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 400, width: "90%", padding: 0, overflow: "hidden" }}
      >
        <div
          className="_react_modal_header"
          style={{
            borderBottom: "1px solid var(--bcolor2)",
            padding: "16px 20px",
          }}
        >
          <h4
            className="_react_modal_title"
            style={{ margin: 0, fontSize: 16 }}
          >
            Reactions
          </h4>
          <button
            className="_react_modal_close"
            onClick={onClose}
            style={{ cursor: "pointer", background: "none", border: "none" }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div
          className="_react_modal_body"
          style={{ padding: "0", maxHeight: 400, overflowY: "auto" }}
        >
          {isLoading && (
            <div style={{ padding: 20, textAlign: "center" }}>Loading...</div>
          )}
          {!isLoading && reactions.length === 0 && (
            <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
              No reactions found.
            </div>
          )}
          {!isLoading && reactions.length > 0 && (
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {reactions.map((r: any) => (
                <li
                  key={r._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "12px 20px",
                    borderBottom: "1px solid rgba(0,0,0,0.05)",
                  }}
                >
                  <div style={{ position: "relative", marginRight: 12, display: "flex", alignItems: "center" }}>
                    <img
                      src={r.user?.profilePicture || "/assets/images/profile.png"}
                      alt=""
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "1px solid rgba(0,0,0,0.05)"
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/assets/images/profile.png";
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        bottom: -2,
                        right: -4,
                        background: "#fff",
                        borderRadius: "50%",
                        padding: "2px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                        fontSize: 14,
                        lineHeight: 1
                      }}
                    >
                      {REACTIONS.find((re) => re.key === r.type)?.emoji}
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        color: "var(--color)",
                      }}
                    >
                      {r.user?.firstName} {r.user?.lastName}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
