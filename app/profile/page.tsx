"use client";

import { useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AppNav from "../components/AppNav";
import ProtectedProvider from "@/src/Provider/ProtectedProvider";
import { useAppSelector, useAppDispatch } from "@/src/redux/hooks";
import {
  selectCurrentUser,
  updateUser,
} from "@/src/redux/features/auth/authSlice";
import {
  useGetMyProfileQuery,
  useGetUserByIdQuery,
  useUpdateProfileMutation,
  useUpdateProfilePictureMutation,
  useUpdateCoverPictureMutation,
} from "@/src/redux/features/user/userApi";
import {
  useGetUserPostsQuery,
  useSharePostMutation,
} from "@/src/redux/features/post/postApi";
import {
  useGetFriendsQuery,
  useSendFriendRequestMutation,
} from "@/src/redux/features/friend/friendApi";
import { useToggleReactionMutation } from "@/src/redux/features/reaction/reactionApi";
import { useToggleSavePostMutation } from "@/src/redux/features/saved/savedApi";
import {
  useAddCommentMutation,
  useGetPostCommentsQuery,
  useAddReplyMutation,
  useDeleteCommentMutation,
} from "@/src/redux/features/comment/commentApi";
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

export default function ProfilePage() {
  return (
    <ProtectedProvider>
      <Suspense
        fallback={
          <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
        }
      >
        <ProfileContent />
      </Suspense>
    </ProtectedProvider>
  );
}

function ProfileContent() {
  const searchParams = useSearchParams();
  const viewingUserId = searchParams.get("userId");
  const currentUser = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();

  const isOwnProfile = !viewingUserId || viewingUserId === currentUser?._id;

  // Profile data
  const { data: myProfile } = useGetMyProfileQuery(undefined, {
    skip: !isOwnProfile,
  });
  const { data: otherProfile } = useGetUserByIdQuery(viewingUserId || "", {
    skip: isOwnProfile || !viewingUserId,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const profile: any = isOwnProfile ? myProfile || currentUser : otherProfile;

  // Posts
  const userId = isOwnProfile ? currentUser?._id : viewingUserId;
  const { data: postsData } = useGetUserPostsQuery(
    { userId: userId || "", page: 1, limit: 20 },
    { skip: !userId },
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const posts = (postsData as any)?.posts || [];

  console.log(posts);

  // Friends
  const { data: friendsData } = useGetFriendsQuery({ page: 1, limit: 20 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const friends = (friendsData as any)?.friends || [];

  // Mutations
  const [sendFriendRequest] = useSendFriendRequestMutation();
  const [updateProfile] = useUpdateProfileMutation();
  const [updateProfilePicture] = useUpdateProfilePictureMutation();
  const [updateCoverPicture] = useUpdateCoverPictureMutation();

  // Local state
  const [activeTab, setActiveTab] = useState<"posts" | "about" | "friends">(
    "posts",
  );
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    bio: "",
    workAt: "",
    position: "",
    currentCity: "",
    hometown: "",
    relationshipStatus: "",
  });
  const [reactorsModalTarget, setReactorsModalTarget] = useState<string | null>(
    null,
  );

  const profilePicRef = useRef<HTMLInputElement>(null);
  const coverPicRef = useRef<HTMLInputElement>(null);

  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : "User";

  const openEditModal = () => {
    setEditForm({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      bio: profile?.bio || "",
      workAt: profile?.workAt || "",
      position: profile?.position || "",
      currentCity: profile?.currentCity || "",
      hometown: profile?.hometown || "",
      relationshipStatus: profile?.relationshipStatus || "",
    });
    setShowEditModal(true);
  };

  const handleSaveProfile = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result: any = await updateProfile(editForm).unwrap();
      dispatch(updateUser(result));
      setShowEditModal(false);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleProfilePicChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("image", file);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result: any = await updateProfilePicture(formData).unwrap();
      dispatch(updateUser({ profilePicture: result.profilePicture }));
      toast.success("Profile picture updated!");
    } catch {
      toast.error("Failed to update picture");
    }
  };

  const handleCoverPicChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("image", file);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result: any = await updateCoverPicture(formData).unwrap();
      dispatch(updateUser({ coverPicture: result.coverPicture }));
      toast.success("Cover picture updated!");
    } catch {
      toast.error("Failed to update cover");
    }
  };

  const handleConnect = async () => {
    if (!viewingUserId) return;
    try {
      await sendFriendRequest(viewingUserId).unwrap();
      toast.success("Friend request sent!");
    } catch {
      toast.error("Failed to send request");
    }
  };

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <AppNav activePage="profile" />

        <div className="container">
          <div className="_layout_inner_wrap">
            <div className="row">
              {/* ─── LEFT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_left_sidebar_wrap">
                  <div className="_layout_left_sidebar_inner">
                    <div className="_left_inner_area_explore _padd_t24 _padd_b6 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <h4 className="_left_inner_area_explore_title _title5 _mar_b24">
                        Profile
                      </h4>
                      <ul className="_left_inner_area_explore_list">
                        {[
                          { label: "Posts", tab: "posts" as const },
                          { label: "About", tab: "about" as const },
                          { label: "Friends", tab: "friends" as const },
                        ].map((item) => (
                          <li
                            key={item.tab}
                            className="_left_inner_area_explore_item"
                          >
                            <button
                              type="button"
                              className={`_left_inner_area_explore_link _friends_tab_btn${activeTab === item.tab ? " _friends_tab_active" : ""}`}
                              onClick={() => setActiveTab(item.tab)}
                              style={{
                                background: "none",
                                border: "none",
                                width: "100%",
                                textAlign: "left",
                                cursor: "pointer",
                              }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#666"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                {item.tab === "posts" && (
                                  <>
                                    <rect
                                      x="3"
                                      y="3"
                                      width="18"
                                      height="18"
                                      rx="2"
                                      ry="2"
                                    />
                                    <line x1="3" y1="9" x2="21" y2="9" />
                                    <line x1="9" y1="21" x2="9" y2="9" />
                                  </>
                                )}
                                {item.tab === "about" && (
                                  <>
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="16" x2="12" y2="12" />
                                    <line x1="12" y1="8" x2="12.01" y2="8" />
                                  </>
                                )}
                                {item.tab === "friends" && (
                                  <>
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                  </>
                                )}
                              </svg>
                              {item.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── MAIN CONTENT ─── */}
              <div className="col-xl-9 col-lg-9 col-md-12 col-sm-12">
                <div className="_layout_middle_wrap">
                  {/* Profile Header / Cover */}
                  <div
                    className="_feed_inner_area _b_radious6 _padd_b24 _mar_b16"
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      className="_profile_cover_wrap"
                      style={{
                        position: "relative",
                        height: 260,
                        background: "#e8efff",
                        overflow: "hidden",
                      }}
                    >
                      <img
                        src={
                          profile?.coverPicture ||
                          "/assets/images/timeline_img.png"
                        }
                        alt=""
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      {isOwnProfile && (
                        <button
                          onClick={() => coverPicRef.current?.click()}
                          style={{
                            position: "absolute",
                            bottom: 16,
                            right: 16,
                            background: "rgba(0,0,0,0.5)",
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 16px",
                            color: "#fff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: 13,
                          }}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                          Edit Cover
                        </button>
                      )}
                      <input
                        ref={coverPicRef}
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleCoverPicChange}
                      />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        padding: "0 24px",
                        marginTop: -50,
                        gap: 20,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            profile?.profilePicture ||
                            "/assets/images/profile.png"
                          }
                          alt=""
                          style={{
                            width: 120,
                            height: 120,
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "4px solid var(--bg1)",
                            background: "var(--bg1)",
                          }}
                        />
                        {isOwnProfile && (
                          <button
                            onClick={() => profilePicRef.current?.click()}
                            style={{
                              position: "absolute",
                              bottom: 4,
                              right: 4,
                              background: "#1890FF",
                              border: "none",
                              borderRadius: "50%",
                              padding: 6,
                              cursor: "pointer",
                            }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#fff"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </button>
                        )}
                        <input
                          ref={profilePicRef}
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={handleProfilePicChange}
                        />
                      </div>

                      <div style={{ flex: 1, paddingTop: 16 }}>
                        <h3
                          style={{
                            fontSize: 22,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          {displayName}
                        </h3>
                        <p style={{ fontSize: 14, color: "var(--color7)" }}>
                          {profile?.bio ||
                            (isOwnProfile
                              ? "Add a bio to tell people about yourself"
                              : "")}
                        </p>
                        {profile?.workAt && (
                          <p
                            style={{
                              fontSize: 13,
                              color: "var(--color7)",
                              marginTop: 4,
                            }}
                          >
                            💼{" "}
                            {profile.position ? `${profile.position} at ` : ""}
                            {profile.workAt}
                          </p>
                        )}
                        {profile?.currentCity && (
                          <p
                            style={{
                              fontSize: 13,
                              color: "var(--color7)",
                              marginTop: 2,
                            }}
                          >
                            📍 Lives in {profile.currentCity}
                          </p>
                        )}
                      </div>

                      <div style={{ paddingBottom: 8 }}>
                        {isOwnProfile ? (
                          <button
                            onClick={openEditModal}
                            style={{
                              background: "#1890FF",
                              color: "#fff",
                              border: "none",
                              borderRadius: 8,
                              padding: "10px 20px",
                              cursor: "pointer",
                              fontWeight: 500,
                              fontSize: 14,
                            }}
                          >
                            Edit Profile
                          </button>
                        ) : (
                          <button
                            onClick={handleConnect}
                            style={{
                              background: "#1890FF",
                              color: "#fff",
                              border: "none",
                              borderRadius: 8,
                              padding: "10px 20px",
                              cursor: "pointer",
                              fontWeight: 500,
                              fontSize: 14,
                            }}
                          >
                            Add Friend
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tab Content */}
                  {activeTab === "posts" && (
                    <div>
                      {posts.length === 0 ? (
                        <div
                          className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24"
                          style={{ textAlign: "center" }}
                        >
                          <p style={{ color: "#999" }}>No posts yet</p>
                        </div>
                      ) : (
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        posts.map((post: any) => (
                          <ProfilePostCard
                            key={post._id}
                            post={post}
                            setReactorsModalTarget={setReactorsModalTarget}
                          />
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === "about" && (
                    <div className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24">
                      <h4 className="_title5 _mar_b24">
                        About {profile?.firstName}
                      </h4>
                      <div
                        className="_about_grid"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: 16,
                        }}
                      >
                        {[
                          {
                            icon: "💼",
                            label: "Works at",
                            value: profile?.workAt,
                          },
                          {
                            icon: "🏢",
                            label: "Position",
                            value: profile?.position,
                          },
                          {
                            icon: "📍",
                            label: "Current City",
                            value: profile?.currentCity,
                          },
                          {
                            icon: "🏠",
                            label: "Hometown",
                            value: profile?.hometown,
                          },
                          {
                            icon: "💕",
                            label: "Relationship",
                            value: profile?.relationshipStatus,
                          },
                          { icon: "📧", label: "Email", value: profile?.email },
                        ].map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              padding: "12px 0",
                              borderBottom: "1px solid var(--bcolor2)",
                            }}
                          >
                            <span style={{ fontSize: 20 }}>{item.icon}</span>
                            <div>
                              <p
                                style={{
                                  fontSize: 12,
                                  color: "var(--color7)",
                                  marginBottom: 2,
                                }}
                              >
                                {item.label}
                              </p>
                              <p style={{ fontSize: 14, fontWeight: 500 }}>
                                {item.value || "Not specified"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === "friends" && (
                    <div className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24">
                      <h4 className="_title5 _mar_b24">
                        Friends ({friends.length})
                      </h4>
                      <div className="row">
                        {friends.length === 0 ? (
                          <div
                            className="col-12"
                            style={{ textAlign: "center", padding: "20px 0" }}
                          >
                            <p style={{ color: "#999" }}>No friends yet</p>
                          </div>
                        ) : (
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          friends.map((f: any) => (
                            <div
                              key={f.friendshipId}
                              className="col-xl-4 col-lg-4 col-md-6 col-sm-12 _mar_b16"
                            >
                              <div className="_friend_card _b_radious6">
                                <div className="_friend_card_img_wrap">
                                  <img
                                    src={
                                      f.user?.profilePicture ||
                                      "/assets/images/profile.png"
                                    }
                                    alt=""
                                    className="_friend_card_img"
                                    style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover" }}
                                  />
                                </div>
                                <div className="_friend_card_info">
                                  <Link href={`/profile?userId=${f.user?._id}`}>
                                    <h4 className="_friend_card_name">
                                      {f.user?.firstName} {f.user?.lastName}
                                    </h4>
                                  </Link>
                                  <p className="_friend_card_role">
                                    {f.user?.email}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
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

      {/* ── Edit Profile Modal ── */}
      {showEditModal && (
        <div
          className="_react_modal_overlay"
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="_react_modal_box"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 500, width: "90%" }}
          >
            <div className="_react_modal_header">
              <h4 className="_react_modal_title">Edit Profile</h4>
              <button
                className="_react_modal_close"
                onClick={() => setShowEditModal(false)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div style={{ padding: "20px 24px" }}>
              {[
                { key: "firstName", label: "First Name", type: "text" },
                { key: "lastName", label: "Last Name", type: "text" },
                { key: "bio", label: "Bio", type: "textarea" },
                { key: "workAt", label: "Works At", type: "text" },
                { key: "position", label: "Position", type: "text" },
                { key: "currentCity", label: "Current City", type: "text" },
                { key: "hometown", label: "Hometown", type: "text" },
                {
                  key: "relationshipStatus",
                  label: "Relationship Status",
                  type: "text",
                },
              ].map((field) => (
                <div key={field.key} style={{ marginBottom: 14 }}>
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      marginBottom: 4,
                      display: "block",
                    }}
                  >
                    {field.label}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="form-control _social_login_input"
                      value={editForm[field.key as keyof typeof editForm]}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      style={{ minHeight: 60 }}
                    />
                  ) : (
                    <input
                      type="text"
                      className="form-control _social_login_input"
                      value={editForm[field.key as keyof typeof editForm]}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  justifyContent: "flex-end",
                  marginTop: 20,
                }}
              >
                <button
                  onClick={() => setShowEditModal(false)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 8,
                    border: "1px solid var(--bcolor2)",
                    background: "none",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: "#1890FF",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Profile Post Card ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ProfilePostCard({
  post,
  setReactorsModalTarget,
}: {
  post: any;
  setReactorsModalTarget: (id: string | null) => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [toggleReaction] = useToggleReactionMutation();
  const [toggleSave] = useToggleSavePostMutation();
  const [addComment] = useAddCommentMutation();
  const [sharePost] = useSharePostMutation();

  const { data: commentsData } = useGetPostCommentsQuery(
    { postId: post._id, page: 1, limit: 10 },
    { skip: !showComments },
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const comments = (commentsData as any)?.comments || [];
  const currentReaction = REACTIONS.find((r) => r.key === post.userReaction);

  const handleReact = async (type: string) => {
    try {
      await toggleReaction({
        targetType: "post",
        targetId: post._id,
        type: type as "thumbs_up" | "love" | "care" | "haha" | "angry",
      }).unwrap();
    } catch {
      /* ignore */
    }
  };

  const handleSave = async () => {
    try {
      const res = await toggleSave(post._id).unwrap();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      toast.success(
        (res as any)?.action === "saved" ? "Post saved!" : "Post unsaved!",
      );
    } catch {
      /* ignore */
    }
  };

  const handleShare = async () => {
    try {
      await sharePost({ postId: post._id }).unwrap();
      toast.success("Post shared!");
    } catch {
      toast.error("Failed to share");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addComment({ postId: post._id, text: commentText.trim() }).unwrap();
      setCommentText("");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img
                src={
                  post.author?.profilePicture || "/assets/images/profile.png"
                }
                alt=""
                className="_post_img"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">
                {post.author?.firstName} {post.author?.lastName}
              </h4>
              <p className="_feed_inner_timeline_post_box_para">
                {formatTimeAgo(post.createdAt)} ·{" "}
                <a href="#">{post.visibility}</a>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSave}
            style={{ background: "none", border: "none", cursor: "pointer" }}
            title="Save post"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={post.isSaved ? "#1890FF" : "none"}
              stroke={post.isSaved ? "#1890FF" : "#666"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
        {post.text && (
          <h4 className="_feed_inner_timeline_post_title">{post.text}</h4>
        )}
        {post.image && (
          <div className="_feed_inner_timeline_image">
            <img
              src={post.image}
              alt=""
              className="_time_img"
              style={{ width: "100%", borderRadius: 6 }}
            />
          </div>
        )}
        {post.sharedFrom && (
          <div
            style={{
              margin: "12px 24px",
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
                <h5 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>
                  {post.sharedFrom.author?.firstName}{" "}
                  {post.sharedFrom.author?.lastName}
                </h5>
                <p style={{ fontSize: 12, color: "#666", margin: 0 }}>
                  {formatTimeAgo(post.sharedFrom.createdAt)}
                </p>
              </div>
            </div>
            {post.sharedFrom.text && (
              <p style={{ fontSize: 14, marginBottom: 8 }}>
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
        <div
          className="_feed_inner_timeline_total_reacts_image"
          onClick={() => setReactorsModalTarget(post._id)}
          style={{ cursor: "pointer" }}
        >
          {post.reactionsCount > 0 && (
            <span
              style={{
                textDecoration: "underline",
                color: "#1890FF",
                margin: 0,
                fontSize: 14,
              }}
            >
              {post.reactionsCount}{" "}
              {post.reactionsCount > 1 ? "Reactions" : "Reaction"}
            </span>
          )}
        </div>
        <div className="_feed_inner_timeline_total_reacts_txt">
          <p className="_feed_inner_timeline_total_reacts_para1">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setShowComments((p) => !p);
              }}
            >
              <span>{post.commentsCount || 0}</span> Comments
            </a>
          </p>
          <p className="_feed_inner_timeline_total_reacts_para2">
            <span>{post.sharesCount || 0}</span> Shares
          </p>
        </div>
      </div>

      <div className="_feed_inner_timeline_reaction">
        <div className="_reaction_picker_wrap">
          <div className="_reaction_picker_popup">
            {REACTIONS.map((r) => (
              <button
                key={r.key}
                className="_reaction_emoji_btn"
                title={r.label}
                onClick={() => handleReact(r.key)}
              >
                <span className="_r_emoji">{r.emoji}</span>
                <span className="_r_label">{r.label}</span>
              </button>
            ))}
          </div>
          <button
            className={`_feed_inner_timeline_reaction_emoji _feed_reaction${post.userReaction ? " _feed_reaction_active" : ""}`}
            style={{ width: "100%" }}
          >
            <span className="_feed_inner_timeline_reaction_link">
              <span>
                {currentReaction ? (
                  <>
                    <span style={{ fontSize: 18, marginRight: 4 }}>
                      {currentReaction.emoji}
                    </span>
                    {currentReaction.label}
                  </>
                ) : (
                  <>
                    <svg
                      className="_reaction_svg"
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                    </svg>
                    Like
                  </>
                )}
              </span>
            </span>
          </button>
        </div>
        <button
          className="_feed_inner_timeline_reaction_comment _feed_reaction"
          onClick={() => setShowComments((p) => !p)}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg
                className="_reaction_svg"
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                fill="none"
                viewBox="0 0 21 21"
              >
                <path
                  stroke="#000"
                  d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z"
                />
                <path
                  stroke="#000"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.938 9.313h7.125M10.5 14.063h3.563"
                />
              </svg>
              Comment
            </span>
          </span>
        </button>
        <button
          className="_feed_inner_timeline_reaction_share _feed_reaction"
          onClick={handleShare}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg
                className="_reaction_svg"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="21"
                fill="none"
                viewBox="0 0 24 21"
              >
                <path
                  stroke="#000"
                  strokeLinejoin="round"
                  d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z"
                />
              </svg>
              Share
            </span>
          </span>
        </button>
      </div>

      {showComments && (
        <div className="_feed_inner_timeline_cooment_area">
          <div className="_feed_inner_comment_box">
            <form
              className="_feed_inner_comment_box_form"
              onSubmit={handleAddComment}
            >
              <div className="_feed_inner_comment_box_content">
                <div
                  className="_feed_inner_comment_box_content_txt"
                  style={{ flex: 1 }}
                >
                  <textarea
                    className="form-control _comment_textarea"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleAddComment(e);
                      }
                    }}
                  ></textarea>
                </div>
              </div>
            </form>
          </div>
          <div className="_timline_comment_main">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {comments.map((comment: any) => (
              <ProfileCommentItem
                key={comment._id}
                comment={comment}
                postId={post._id}
              />
            ))}
            {comments.length === 0 && (
              <p style={{ padding: "8px 24px", color: "#999", fontSize: 13 }}>
                No comments yet
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── PROFILE COMMENT ITEM ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ProfileCommentItem({
  comment,
  postId,
}: {
  comment: any;
  postId: string;
}) {
  const currentUser = useAppSelector(selectCurrentUser);
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [addReply] = useAddReplyMutation();
  const [deleteComment] = useDeleteCommentMutation();
  const [toggleReaction] = useToggleReactionMutation();

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      await addReply({
        postId,
        commentId: comment._id,
        text: replyText.trim(),
      }).unwrap();
      setReplyText("");
      setShowReply(false);
    } catch {
      toast.error("Failed to reply");
    }
  };

  const handleReactComment = async (type: string) => {
    try {
      await toggleReaction({
        targetType: "comment",
        targetId: comment._id,
        type: type as "thumbs_up" | "love" | "care" | "haha" | "angry",
      }).unwrap();
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="_comment_main">
      <div className="_comment_image">
        <a href="#">
          <img
            src={comment.author?.profilePicture || "/assets/images/profile.png"}
            alt=""
            className="_comment_img1"
            style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
          />
        </a>
      </div>
      <div className="_comment_area">
        <div
          className="_comment_details"
          style={{
            background: "#F0F2F5",
            borderRadius: "18px",
            padding: "8px 12px",
            display: "inline-block",
            backgroundColor: "var(--bg1)",
            marginBottom: 4,
          }}
        >
          <div className="_comment_name" style={{ margin: 0 }}>
            <a href="#">
              <h4
                className="_comment_name_title"
                style={{ fontSize: 13, fontWeight: 600 }}
              >
                {comment.author?.firstName} {comment.author?.lastName}
              </h4>
            </a>
          </div>
          <div className="_comment_status" style={{ margin: 0 }}>
            <p
              className="_comment_status_text"
              style={{ fontSize: 15, margin: 0 }}
            >
              {comment.text}
            </p>
          </div>
        </div>
        <ul className="_comment_reply_list">
          <li>
            <div className="_reaction_picker_wrap _reaction_picker_wrap_sm">
              <div className="_reaction_picker_popup _reaction_picker_popup_sm">
                {REACTIONS.map((r) => (
                  <button
                    key={r.key}
                    className="_reaction_emoji_btn _reaction_emoji_btn_sm"
                    title={r.label}
                    onClick={() => handleReactComment(r.key)}
                  >
                    <span className="_r_emoji">{r.emoji}</span>
                  </button>
                ))}
              </div>
              <span className="_comment_action_btn">
                Like{" "}
                {comment.reactionsCount > 0 && `(${comment.reactionsCount})`}
              </span>
            </div>
          </li>
          <li>
            <span
              className="_comment_action_btn"
              onClick={() => setShowReply((p) => !p)}
            >
              Reply {comment.repliesCount > 0 && `(${comment.repliesCount})`}
            </span>
          </li>
          <li>
            <span className="_time_link">
              · {formatTimeAgo(comment.createdAt)}
            </span>
          </li>
          {currentUser && currentUser._id === comment.author?._id && (
            <li>
              <span
                className="_comment_action_btn"
                style={{ color: "#d93025", marginLeft: 4 }}
                onClick={async () => {
                  try {
                    await deleteComment(comment._id).unwrap();
                    toast.success("Comment deleted");
                  } catch {
                    toast.error("Failed to delete comment");
                  }
                }}
              >
                Delete
              </span>
            </li>
          )}
        </ul>
        {showReply && (
          <div className="_feed_inner_comment_box _reply_box">
            <form
              className="_feed_inner_comment_box_form"
              onSubmit={handleReply}
            >
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_txt _reply_input_wrap">
                  <span className="_reply_mention">
                    @{comment.author?.firstName}
                  </span>
                  <textarea
                    className="form-control _comment_textarea"
                    placeholder="Write a reply..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleReply(e as unknown as React.FormEvent);
                      }
                    }}
                    autoFocus
                  ></textarea>
                  <button
                    type="button"
                    className="_reply_close_btn"
                    onClick={() => setShowReply(false)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
