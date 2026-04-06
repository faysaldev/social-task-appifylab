"use client";

import { useState } from "react";
import AppNav from "../components/AppNav";
import ProtectedProvider from "@/src/Provider/ProtectedProvider";
import { useGetSavedPostsQuery, useToggleSavePostMutation } from "@/src/redux/features/saved/savedApi";
import { useToggleReactionMutation } from "@/src/redux/features/reaction/reactionApi";
import { useSharePostMutation } from "@/src/redux/features/post/postApi";
import { toast } from "sonner";
import ReactorsModal from "../components/ReactorsModal";

const REACTIONS = [
  { key: "thumbs_up", emoji: "👍", label: "Like" },
  { key: "love", emoji: "❤️", label: "Love" },
  { key: "care", emoji: "🥰", label: "Care" },
  { key: "haha", emoji: "😂", label: "Haha" },
  { key: "angry", emoji: "😡", label: "Angry" },
];

function formatTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

export default function SavedPage() {
  return (
    <ProtectedProvider>
      <SavedContent />
    </ProtectedProvider>
  );
}

function SavedContent() {
  const { data: savedData, isLoading } = useGetSavedPostsQuery({ page: 1, limit: 50 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const savedPosts = (savedData as any)?.savedPosts || [];
  const [reactorsModalTarget, setReactorsModalTarget] = useState<string | null>(null);

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <AppNav activePage="saved" />

        <div className="container">
          <div className="_layout_inner_wrap">
            <div className="row">

              {/* ─── LEFT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_left_sidebar_wrap">
                  <div className="_layout_left_sidebar_inner">
                    <div className="_left_inner_area_explore _padd_t24 _padd_b6 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <h4 className="_left_inner_area_explore_title _title5 _mar_b24">Saved Items</h4>
                      <ul className="_left_inner_area_explore_list">
                        <li className="_left_inner_area_explore_item">
                          <span className="_left_inner_area_explore_link _friends_tab_btn _friends_tab_active" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                            </svg>
                            All Saved
                            <span className="_friends_count_badge">{savedPosts.length}</span>
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── MAIN SAVED POSTS ─── */}
              <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
                <div className="_layout_middle_wrap">
                  <div className="_feed_inner_area _b_radious6 _padd_t16 _padd_r24 _padd_l24 _padd_b16 _mar_b16">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <h4 className="_title5">Saved Posts</h4>
                        <p style={{ fontSize: 13, color: "var(--color7)", marginTop: 4 }}>
                          Only you can see what you&apos;ve saved
                        </p>
                      </div>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1890FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                    </div>
                  </div>

                  {isLoading ? (
                    <div className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24 _mar_b16" style={{ textAlign: "center" }}>
                      <p style={{ color: "#999" }}>Loading saved posts...</p>
                    </div>
                  ) : savedPosts.length === 0 ? (
                    <div className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24 _mar_b16" style={{ textAlign: "center" }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 12 }}>
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                      <p style={{ color: "var(--color7)" }}>No saved posts yet</p>
                    </div>
                  ) : (
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    savedPosts.map((post: any) => (
                      <SavedPostCard key={post._id} post={post} setReactorsModalTarget={setReactorsModalTarget} />
                    ))
                  )}
                </div>
              </div>

              {/* ─── RIGHT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_right_sidebar_wrap">
                  <div className="_layout_right_sidebar_inner">
                    <div className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24">
                      <h4 className="_title5 _mar_b16">Collections</h4>
                      {["Favourite Reads", "Design Inspiration", "Tech News", "Work Resources"].map(col => (
                        <div key={col} className="_collection_item">
                          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1890FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ borderRadius: 8, padding: 6, background: "rgba(24,144,255,0.08)" }}>
                            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                          </svg>
                          <span className="_collection_name">{col}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {reactorsModalTarget && (
          <ReactorsModal
            targetId={reactorsModalTarget}
            onClose={() => setReactorsModalTarget(null)}
          />
        )}
      </div>
    </div>
  );
}

/* ── Saved Post Card ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SavedPostCard({ post, setReactorsModalTarget }: { post: any; setReactorsModalTarget: (id: string | null) => void }) {
  const [toggleSave] = useToggleSavePostMutation();
  const [toggleReaction] = useToggleReactionMutation();
  const [sharePost] = useSharePostMutation();
  const [showComments, setShowComments] = useState(false);
  const currentReaction = REACTIONS.find(r => r.key === post.userReaction);

  const handleUnsave = async () => {
    try {
      await toggleSave(post._id).unwrap();
      toast.success("Post removed from saved!");
    } catch { toast.error("Failed to unsave"); }
  };

  const handleShare = async () => {
    try {
      await sharePost({ postId: post._id }).unwrap();
      toast.success("Post shared!");
    } catch { toast.error("Failed to share"); }
  };

  const handleReact = async (type: string) => {
    try {
      await toggleReaction({ targetType: "post", targetId: post._id, type: type as "thumbs_up" | "love" | "care" | "haha" | "angry" }).unwrap();
    } catch { /* ignore */ }
  };

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img src={post.author?.profilePicture || "/assets/images/profile.png"} alt="" className="_post_img" style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }} />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">{post.author?.firstName} {post.author?.lastName}</h4>
              <p className="_feed_inner_timeline_post_box_para">{formatTimeAgo(post.createdAt)} · <a href="#">{post.visibility}</a></p>
            </div>
          </div>
          <button type="button" className="_unsave_btn" title="Remove from saved" onClick={handleUnsave}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="#1890FF" stroke="#1890FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
        {post.text && <h4 className="_feed_inner_timeline_post_title">{post.text}</h4>}
        {post.image && (
          <div className="_feed_inner_timeline_image">
            <img src={post.image} alt="" className="_time_img" style={{ width: "100%", borderRadius: 6 }} />
          </div>
        )}
        {post.sharedFrom && (
          <div
            style={{
              margin: "12px 0 0",
              padding: "16px",
              border: "1px solid var(--bcolor2)",
              borderRadius: "8px",
              background: "rgba(0,0,0,0.02)",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <img
                src={
                  post.sharedFrom.author?.profilePicture ||
                  "/assets/images/profile.png"
                }
                alt=""
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
              <div>
                <h5 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>
                  {post.sharedFrom.author?.firstName}{" "}
                  {post.sharedFrom.author?.lastName}
                </h5>
                <p style={{ fontSize: 11, color: "#666", margin: 0 }}>
                  {formatTimeAgo(post.sharedFrom.createdAt)}
                </p>
              </div>
            </div>
            {post.sharedFrom.text && (
              <p style={{ fontSize: 13, marginBottom: 8 }}>
                {post.sharedFrom.text}
              </p>
            )}
            {post.sharedFrom.image && (
              <img
                src={post.sharedFrom.image}
                alt=""
                style={{ width: "100%", borderRadius: 6 }}
              />
            )}
          </div>
        )}
      </div>

      <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
        <div className="_feed_inner_timeline_total_reacts_image" onClick={() => setReactorsModalTarget(post._id)} style={{ cursor: "pointer" }}>
          {post.reactionsCount > 0 && (
            <span style={{ textDecoration: "underline", color: "#1890FF", margin: 0, fontSize: 14 }}>
              {post.reactionsCount} {post.reactionsCount > 1 ? "Reactions" : "Reaction"}
            </span>
          )}
        </div>
        <div className="_feed_inner_timeline_total_reacts_txt">
          <p className="_feed_inner_timeline_total_reacts_para1"><a href="#" onClick={e => { e.preventDefault(); setShowComments(p => !p); }}><span>{post.commentsCount || 0}</span> Comment</a></p>
          <p className="_feed_inner_timeline_total_reacts_para2"><span>{post.sharesCount || 0}</span> Share</p>
        </div>
      </div>

      <div className="_feed_inner_timeline_reaction">
        <div className="_reaction_picker_wrap">
          <div className="_reaction_picker_popup">
            {REACTIONS.map(r => (
              <button key={r.key} className="_reaction_emoji_btn" title={r.label} onClick={() => handleReact(r.key)}>
                <span className="_r_emoji">{r.emoji}</span>
                <span className="_r_label">{r.label}</span>
              </button>
            ))}
          </div>
          <button className={`_feed_inner_timeline_reaction_emoji _feed_reaction${post.userReaction ? " _feed_reaction_active" : ""}`} style={{ width: "100%" }}>
            <span className="_feed_inner_timeline_reaction_link"><span>
              {currentReaction ? (
                <><span style={{ fontSize: 18, marginRight: 4 }}>{currentReaction.emoji}</span>{currentReaction.label}</>
              ) : (
                <>
                  <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                  </svg>
                  Like
                </>
              )}
            </span></span>
          </button>
        </div>
        <button className="_feed_inner_timeline_reaction_comment _feed_reaction" onClick={() => setShowComments(p => !p)}>
          <span className="_feed_inner_timeline_reaction_link"><span>
            <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width="21" height="21" fill="none" viewBox="0 0 21 21">
              <path stroke="#000" d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z" />
              <path stroke="#000" strokeLinecap="round" strokeLinejoin="round" d="M6.938 9.313h7.125M10.5 14.063h3.563" />
            </svg>
            Comment
          </span></span>
        </button>
        <button className="_feed_inner_timeline_reaction_share _feed_reaction" onClick={handleShare}>
          <span className="_feed_inner_timeline_reaction_link"><span>
            <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width="24" height="21" fill="none" viewBox="0 0 24 21">
              <path stroke="#000" strokeLinejoin="round" d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z" />
            </svg>
            Share
          </span></span>
        </button>
      </div>

      {showComments && (
        <div className="_feed_inner_timeline_cooment_area">
          <div className="_feed_inner_comment_box">
            <form className="_feed_inner_comment_box_form" onSubmit={e => e.preventDefault()}>
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_txt">
                  <textarea className="form-control _comment_textarea" placeholder="Write a comment..."></textarea>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
