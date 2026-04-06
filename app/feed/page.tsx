"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import AppNav from "../components/AppNav";
import ProtectedProvider from "@/src/Provider/ProtectedProvider";
import { useAppSelector } from "@/src/redux/hooks";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import {
  useGetFeedQuery,
  useCreatePostMutation,
  useDeletePostMutation,
  useToggleVisibilityMutation,
  useSharePostMutation,
} from "@/src/redux/features/post/postApi";
import { useToggleReactionMutation, useGetReactionsQuery } from "@/src/redux/features/reaction/reactionApi";
import { useToggleSavePostMutation } from "@/src/redux/features/saved/savedApi";
import {
  useGetPostCommentsQuery,
  useAddCommentMutation,
  useAddReplyMutation,
  useDeleteCommentMutation,
} from "@/src/redux/features/comment/commentApi";
import {
  useGetStoriesFeedQuery,
  useCreateStoryMutation,
  useViewStoryMutation,
} from "@/src/redux/features/story/storyApi";
import { useGetAllUsersQuery } from "@/src/redux/features/user/userApi";
import {
  useGetFriendsQuery,
  useSendFriendRequestMutation,
} from "@/src/redux/features/friend/friendApi";
import { toast } from "sonner";

import ReactorsModal from "../components/ReactorsModal";

/* ── Reactions shared across all PostCards ── */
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
  if (diff < 3600)
    return `${Math.floor(diff / 60)} minute${Math.floor(diff / 60) > 1 ? "s" : ""} ago`;
  if (diff < 86400)
    return `${Math.floor(diff / 3600)} hour${Math.floor(diff / 3600) > 1 ? "s" : ""} ago`;
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? "s" : ""} ago`;
}

export default function FeedPage() {
  return (
    <ProtectedProvider>
      <FeedContent />
    </ProtectedProvider>
  );
}

function FeedContent() {
  const user = useAppSelector(selectCurrentUser);
  const [page] = useState(1);
  const [storyOffset, setStoryOffset] = useState(0);
  const [storyViewer, setStoryViewer] = useState<number | null>(null);
  const [reactorsModalTarget, setReactorsModalTarget] = useState<string | null>(null);
  const storyTrackRef = useRef<HTMLDivElement>(null);

  // Post composer
  const [postText, setPostText] = useState("");
  const [postImage, setPostImage] = useState<File | null>(null);
  const [postVisibility, setPostVisibility] = useState<"public" | "private">(
    "public",
  );
  const [storyPreviewImage, setStoryPreviewImage] = useState<File | null>(null);
  const postImageRef = useRef<HTMLInputElement>(null);
  const storyImageRef = useRef<HTMLInputElement>(null);

  // API hooks
  const { data: feedData, isLoading: feedLoading } = useGetFeedQuery({
    page,
    limit: 20,
  });
  const { data: storiesData } = useGetStoriesFeedQuery(undefined);
  const { data: allUsersData } = useGetAllUsersQuery(undefined);
  const { data: friendsData } = useGetFriendsQuery({ page: 1, limit: 20 });
  const [createPost, { isLoading: creating }] = useCreatePostMutation();
  const [createStory, { isLoading: isCreatingStory }] =
    useCreateStoryMutation();
  const [sendFriendRequest] = useSendFriendRequestMutation();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const posts = (feedData as any)?.posts || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const storyGroups = (storiesData as any[]) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allUsers = (allUsersData as any[]) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const friends = (friendsData as any)?.friends || [];

  const scrollStories = (dir: "next" | "prev") => {
    const track = storyTrackRef.current;
    if (!track) return;
    const containerW = track.parentElement?.clientWidth ?? track.clientWidth;
    const itemW = containerW * 0.25;
    const totalItems = storyGroups.length + 1;
    const maxOffset = Math.max(0, itemW * (totalItems - 4));
    if (dir === "next") {
      setStoryOffset((prev) => Math.min(prev + itemW, maxOffset));
    } else {
      setStoryOffset((prev) => Math.max(0, prev - itemW));
    }
  };

  useEffect(() => {
    if (storyTrackRef.current) {
      storyTrackRef.current.style.transform = `translateX(-${storyOffset}px)`;
    }
  }, [storyOffset]);

  const handleCreatePost = async () => {
    if (!postText.trim() && !postImage) {
      toast.error("Please add some text or an image");
      return;
    }
    try {
      const formData = new FormData();
      if (postText.trim()) formData.append("text", postText.trim());
      if (postImage) formData.append("image", postImage);
      formData.append("visibility", postVisibility);
      await createPost(formData).unwrap();
      setPostText("");
      setPostImage(null);
      if (postImageRef.current) postImageRef.current.value = "";
      toast.success("Post created!");
    } catch {
      toast.error("Failed to create post");
    }
  };

  const handleSelectStoryImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setStoryPreviewImage(file);
  };

  const handlePublishStory = async () => {
    if (!storyPreviewImage) return;
    try {
      const formData = new FormData();
      formData.append("image", storyPreviewImage);
      await createStory(formData).unwrap();
      toast.success("Story created!");
      setStoryPreviewImage(null);
      if (storyImageRef.current) storyImageRef.current.value = "";
    } catch {
      toast.error("Failed to create story");
    }
  };

  const handleConnect = async (userId: string) => {
    try {
      await sendFriendRequest(userId).unwrap();
      toast.success("Friend request sent!");
    } catch {
      toast.error("Failed to send request");
    }
  };

  // Build flat story array for viewer
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flatStories: { author: any; story: any }[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  storyGroups.forEach((group: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    group.stories?.forEach((s: any) => {
      flatStories.push({ author: group.author, story: s });
    });
  });

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <AppNav activePage="feed" />

        <div className="container">
          <div className="_layout_inner_wrap">
            <div className="row">
              {/* ─── LEFT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_left_sidebar_wrap">
                  {/* Explore */}
                  <div className="_layout_left_sidebar_inner">
                    <div className="_left_inner_area_explore _padd_t24 _padd_b6 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <h4 className="_left_inner_area_explore_title _title5 _mar_b24">
                        Explore
                      </h4>
                      <ul className="_left_inner_area_explore_list">
                        {[
                          { href: "/feed", label: "Home", icon: "home" },
                          {
                            href: "/friends",
                            label: "Find friends",
                            icon: "friends",
                          },
                          {
                            href: "/saved",
                            label: "Bookmarks",
                            icon: "bookmark",
                          },
                          {
                            href: "/profile",
                            label: "Profile",
                            icon: "profile",
                          },
                        ].map((item) => (
                          <li
                            key={item.label}
                            className="_left_inner_area_explore_item"
                          >
                            <Link
                              href={item.href}
                              className="_left_inner_area_explore_link"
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
                                {item.icon === "home" && (
                                  <>
                                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                  </>
                                )}
                                {item.icon === "friends" && (
                                  <>
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                  </>
                                )}
                                {item.icon === "bookmark" && (
                                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                                )}
                                {item.icon === "profile" && (
                                  <>
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                  </>
                                )}
                              </svg>
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Suggested People */}
                  <div className="_layout_left_sidebar_inner">
                    <div className="_left_inner_area_suggest _padd_t24 _padd_b6 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <div className="_left_inner_area_suggest_content _mar_b24">
                        <h4 className="_left_inner_area_suggest_content_title _title5">
                          Suggested People
                        </h4>
                        <span>
                          <Link
                            className="_left_inner_area_suggest_content_txt_link"
                            href="/friends"
                          >
                            See All
                          </Link>
                        </span>
                      </div>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {allUsers.slice(0, 3).map((p: any) => (
                        <div
                          key={p._id}
                          className="_left_inner_area_suggest_info"
                        >
                          <div className="_left_inner_area_suggest_info_box">
                            <div className="_left_inner_area_suggest_info_image">
                              <Link href={`/profile?userId=${p._id}`}>
                                <img
                                  src={
                                    p.profilePicture ||
                                    "/assets/images/profile.png"
                                  }
                                  alt=""
                                  className="_info_img1"
                                  style={{
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    width: 40,
                                    height: 40,
                                  }}
                                />
                              </Link>
                            </div>
                            <div className="_left_inner_area_suggest_info_txt">
                              <Link href={`/profile?userId=${p._id}`}>
                                <h4 className="_left_inner_area_suggest_info_title">
                                  {p.firstName} {p.lastName}
                                </h4>
                              </Link>
                              <p className="_left_inner_area_suggest_info_para">
                                {p.workAt || p.email}
                              </p>
                            </div>
                          </div>
                          <div className="_left_inner_area_suggest_info_link">
                            <button
                              onClick={() => handleConnect(p._id)}
                              className="_info_link"
                              style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "#1890FF",
                              }}
                            >
                              Connect
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── MIDDLE FEED ─── */}
              <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
                <div className="_layout_middle_wrap">
                  <div className="_layout_middle_inner">
                    {/* Story Cards Carousel */}
                    <div className="_feed_inner_ppl_card _mar_b16">
                      {storyOffset > 0 && (
                        <div className="_feed_inner_story_arrow _story_arrow_left">
                          <button
                            type="button"
                            className="_feed_inner_story_arrow_btn"
                            onClick={() => scrollStories("prev")}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="9"
                              height="8"
                              fill="none"
                              viewBox="0 0 9 8"
                              style={{ transform: "rotate(180deg)" }}
                            >
                              <path
                                fill="#fff"
                                d="M8 4l.366-.341.318.341-.318.341L8 4zm-7 .5a.5.5 0 010-1v1zM5.566.659l2.8 3-.732.682-2.8-3L5.566.66zm2.8 3.682l-2.8 3-.732-.682 2.8-3 .732.682zM8 4.5H1v-1h7v1z"
                              />
                            </svg>
                          </button>
                        </div>
                      )}
                      <div className="_feed_inner_story_arrow">
                        <button
                          type="button"
                          className="_feed_inner_story_arrow_btn"
                          onClick={() => scrollStories("next")}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="9"
                            height="8"
                            fill="none"
                            viewBox="0 0 9 8"
                          >
                            <path
                              fill="#fff"
                              d="M8 4l.366-.341.318.341-.318.341L8 4zm-7 .5a.5.5 0 010-1v1zM5.566.659l2.8 3-.732.682-2.8-3L5.566.66zm2.8 3.682l-2.8 3-.732-.682 2.8-3 .732.682zM8 4.5H1v-1h7v1z"
                            />
                          </svg>
                        </button>
                      </div>
                      <div className="_story_carousel_overflow">
                        <div
                          className="_story_carousel_track"
                          ref={storyTrackRef}
                        >
                          {/* Your Story - add button */}
                          <div
                            className="_story_item"
                            style={{ cursor: "pointer" }}
                          >
                            <div className="_feed_inner_profile_story _b_radious6">
                              <div className="_feed_inner_profile_story_image">
                                <img
                                  src={
                                    user?.profilePicture ||
                                    "/assets/images/profile.png"
                                  }
                                  alt=""
                                  className="_story_img"
                                  style={{ objectFit: "cover" }}
                                />
                              </div>
                              <div
                                className="_feed_inner_story_btn"
                                style={{ marginTop: 100 }}
                              >
                                <button
                                  type="button"
                                  className="_feed_inner_story_btn_link"
                                  onClick={() => storyImageRef.current?.click()}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <line x1="12" y1="5" x2="12" y2="19" />
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                </button>
                                <input
                                  ref={storyImageRef}
                                  type="file"
                                  accept="image/*"
                                  style={{ display: "none" }}
                                  onChange={handleSelectStoryImage}
                                />
                              </div>
                              <div className="_feed_inner_ppl_card_area">
                                <p className="_feed_inner_ppl_card_area_link_txt">
                                  Your Story
                                </p>
                              </div>
                            </div>
                          </div>
                          {/* Other stories */}
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {storyGroups
                            .filter((g: any) => g.author?._id !== user?._id)
                            .map((group: any, idx: number) => (
                              <div
                                key={group.author?._id || idx}
                                className="_story_item"
                                onClick={() => {
                                  // Find index in flatStories for this group's first story
                                  const flatIdx = flatStories.findIndex(
                                    (fs) =>
                                      fs.author?._id === group.author?._id,
                                  );
                                  if (flatIdx >= 0) setStoryViewer(flatIdx);
                                }}
                                style={{ cursor: "pointer" }}
                              >
                                <div className="_feed_inner_public_story _b_radious6">
                                  <div className="_feed_inner_public_story_image">
                                    <img
                                      src={
                                        group.stories?.[0]?.image ||
                                        "/assets/images/card_ppl1.png"
                                      }
                                      alt=""
                                      className="_story_img"
                                      style={{ objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="_story_card_avatar_wrap">
                                    <img
                                      src={
                                        group.author?.profilePicture ||
                                        "/assets/images/profile.png"
                                      }
                                      alt=""
                                      className="_story_card_avatar"
                                      style={{
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                      }}
                                    />
                                  </div>
                                  <div className="_feed_inner_ppl_card_area">
                                    <p className="_feed_inner_ppl_card_area_txt">
                                      {group.author?.firstName}{" "}
                                      {group.author?.lastName?.charAt(0)}.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>

                    {/* Post Composer */}
                    <div className="_feed_inner_text_area _b_radious6 _mar_b16 _feed_inner_area">
                      <div className="_feed_inner_text_area_box _padd_t24 _padd_r24 _padd_l24">
                        <div className="_feed_inner_text_area_box_image">
                          <img
                            src={
                              user?.profilePicture ||
                              "/assets/images/profile.png"
                            }
                            alt=""
                            className="_txt_img"
                            style={{
                              borderRadius: "50%",
                              objectFit: "cover",
                              width: 40,
                              height: 40,
                            }}
                          />
                        </div>
                        <div className="form-floating _feed_inner_text_area_box_form">
                          <textarea
                            className="form-control _textarea"
                            placeholder="Leave a comment here"
                            id="floatingTextarea"
                            value={postText}
                            onChange={(e) => setPostText(e.target.value)}
                          ></textarea>
                          <label
                            className="_feed_textarea_label"
                            htmlFor="floatingTextarea"
                          >
                            What&apos;s on your mind, {user?.firstName}?
                          </label>
                        </div>
                      </div>
                      {postImage && (
                        <div
                          style={{
                            padding: "8px 24px",
                            position: "relative",
                            display: "inline-block",
                          }}
                        >
                          <img
                            src={URL.createObjectURL(postImage)}
                            alt="Preview"
                            style={{
                              maxHeight: 200,
                              borderRadius: 8,
                              objectFit: "cover",
                            }}
                          />
                          <button
                            onClick={() => {
                              setPostImage(null);
                              if (postImageRef.current)
                                postImageRef.current.value = "";
                            }}
                            style={{
                              position: "absolute",
                              top: 16,
                              right: 32,
                              background: "rgba(0,0,0,0.6)",
                              border: "none",
                              borderRadius: "50%",
                              width: 28,
                              height: 28,
                              cursor: "pointer",
                              color: "#fff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 16,
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                      <div className="_feed_inner_text_area_bottom">
                        <div className="_feed_inner_text_area_item">
                          <div className="_feed_inner_text_area_bottom_photo _feed_common">
                            <button
                              type="button"
                              className="_feed_inner_text_area_bottom_photo_link"
                              onClick={() => postImageRef.current?.click()}
                            >
                              <span className="_feed_inner_text_area_bottom_photo_iamge _mar_img">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="20"
                                  fill="none"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fill="#666"
                                    d="M13.916 0c3.109 0 5.18 2.429 5.18 5.914v8.17c0 3.486-2.072 5.916-5.18 5.916H5.999C2.89 20 .827 17.572.827 14.085v-8.17C.827 2.43 2.897 0 6 0h7.917zm0 1.504H5.999c-2.321 0-3.799 1.735-3.799 4.41v8.17c0 2.68 1.472 4.412 3.799 4.412h7.917c2.328 0 3.807-1.734 3.807-4.411v-8.17c0-2.678-1.478-4.411-3.807-4.411z"
                                  />
                                </svg>
                              </span>
                              Photo
                            </button>
                            <input
                              ref={postImageRef}
                              type="file"
                              accept="image/*"
                              style={{ display: "none" }}
                              onChange={(e) =>
                                setPostImage(e.target.files?.[0] || null)
                              }
                            />
                          </div>
                          <div className="_feed_inner_text_area_bottom_event _feed_common">
                            <button
                              type="button"
                              className="_feed_inner_text_area_bottom_photo_link"
                              onClick={() =>
                                setPostVisibility((v) =>
                                  v === "public" ? "private" : "public",
                                )
                              }
                            >
                              <span className="_feed_inner_text_area_bottom_photo_iamge _mar_img">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#666"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  {postVisibility === "public" ? (
                                    <>
                                      <circle cx="12" cy="12" r="10" />
                                      <line x1="2" y1="12" x2="22" y2="12" />
                                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                    </>
                                  ) : (
                                    <>
                                      <rect
                                        x="3"
                                        y="11"
                                        width="18"
                                        height="11"
                                        rx="2"
                                        ry="2"
                                      />
                                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </>
                                  )}
                                </svg>
                              </span>
                              {postVisibility === "public"
                                ? "Public"
                                : "Private"}
                            </button>
                          </div>
                        </div>
                        <div className="_feed_inner_text_area_btn">
                          <button
                            type="button"
                            className="_feed_inner_text_area_btn_link"
                            onClick={handleCreatePost}
                            disabled={creating}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="13"
                              fill="none"
                              viewBox="0 0 14 13"
                            >
                              <path
                                fill="#fff"
                                fillRule="evenodd"
                                d="M6.37 7.879l2.438 3.955a.335.335 0 00.34.162c.068-.01.23-.05.289-.247l3.049-10.297a.348.348 0 00-.09-.35.341.341 0 00-.34-.088L1.75 4.03a.34.34 0 00-.247.289.343.343 0 00.16.347L5.666 7.17 9.2 3.597a.5.5 0 01.712.703L6.37 7.88z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{creating ? "Posting..." : "Post"}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Posts */}
                    {feedLoading ? (
                      <div
                        className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24"
                        style={{ textAlign: "center" }}
                      >
                        <p style={{ color: "#999" }}>Loading feed...</p>
                      </div>
                    ) : posts.length === 0 ? (
                      <div
                        className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24"
                        style={{ textAlign: "center" }}
                      >
                        <p style={{ color: "#999" }}>
                          No posts yet. Be the first to post!
                        </p>
                      </div>
                    ) : (
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      posts.map((post: any) => (
                        <PostCard
                          key={post._id}
                          post={post}
                          currentUserId={user?._id || ""}
                          setReactorsModalTarget={setReactorsModalTarget}
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* ─── RIGHT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_right_sidebar_wrap">
                  {/* You Might Like */}
                  <div className="_layout_right_sidebar_inner">
                    <div className="_right_inner_area_info _padd_t24 _padd_b24 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <div className="_right_inner_area_info_content _mar_b24">
                        <h4 className="_right_inner_area_info_content_title _title5">
                          You Might Like
                        </h4>
                        <span>
                          <Link
                            className="_right_inner_area_info_content_txt_link"
                            href="/friends"
                          >
                            See All
                          </Link>
                        </span>
                      </div>
                      <hr className="_underline" />
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {allUsers.slice(0, 1).map((p: any) => (
                        <div key={p._id} className="_right_inner_area_info_ppl">
                          <div className="_right_inner_area_info_box">
                            <div className="_right_inner_area_info_box_image">
                              <Link href={`/profile?userId=${p._id}`}>
                                <img
                                  src={
                                    p.profilePicture ||
                                    "/assets/images/profile.png"
                                  }
                                  alt=""
                                  className="_ppl_img"
                                  style={{
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                  }}
                                />
                              </Link>
                            </div>
                            <div className="_right_inner_area_info_box_txt">
                              <Link href={`/profile?userId=${p._id}`}>
                                <h4 className="_right_inner_area_info_box_title">
                                  {p.firstName} {p.lastName}
                                </h4>
                              </Link>
                              <p className="_right_inner_area_info_box_para">
                                {p.workAt || p.email}
                              </p>
                            </div>
                          </div>
                          <div className="_right_info_btn_grp">
                            <button
                              type="button"
                              className="_right_info_btn_link"
                            >
                              Ignore
                            </button>
                            <button
                              type="button"
                              className="_right_info_btn_link _right_info_btn_link_active"
                              onClick={() => handleConnect(p._id)}
                            >
                              Follow
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Your Friends */}
                  <div className="_layout_right_sidebar_inner">
                    <div className="_feed_right_inner_area_card _padd_t24 _padd_b6 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <div className="_feed_top_fixed">
                        <div className="_feed_right_inner_area_card_content _mar_b24">
                          <h4 className="_feed_right_inner_area_card_content_title _title5">
                            Your Friends
                          </h4>
                          <span>
                            <Link
                              className="_feed_right_inner_area_card_content_txt_link"
                              href="/friends"
                            >
                              See All
                            </Link>
                          </span>
                        </div>
                      </div>
                      <div className="_feed_bottom_fixed">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {friends.map((f: any, idx: number) => (
                          <div
                            key={idx}
                            className="_feed_right_inner_area_card_ppl"
                          >
                            <div className="_feed_right_inner_area_card_ppl_box">
                              <div className="_feed_right_inner_area_card_ppl_image">
                                <Link href={`/profile?userId=${f.user?._id}`}>
                                  <img
                                    src={
                                      f.user?.profilePicture ||
                                      "/assets/images/profile.png"
                                    }
                                    alt=""
                                    className="_box_ppl_img"
                                    style={{
                                      borderRadius: "50%",
                                      objectFit: "cover",
                                    }}
                                  />
                                </Link>
                              </div>
                              <div className="_feed_right_inner_area_card_ppl_txt">
                                <Link href={`/profile?userId=${f.user?._id}`}>
                                  <h4 className="_feed_right_inner_area_card_ppl_title">
                                    {f.user?.firstName} {f.user?.lastName}
                                  </h4>
                                </Link>
                                <p className="_feed_right_inner_area_card_ppl_para">
                                  {f.user?.email}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                        {friends.length === 0 && (
                          <p
                            style={{
                              color: "#999",
                              fontSize: 13,
                              padding: "12px 0",
                            }}
                          >
                            No friends yet
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Story Viewer Overlay ── */}
      {storyViewer !== null && flatStories.length > 0 && (
        <StoryViewerComponent
          flatStories={flatStories}
          index={storyViewer}
          onClose={() => setStoryViewer(null)}
          onChange={setStoryViewer}
        />
      )}

      {/* ── Reactors Modal ── */}
      {reactorsModalTarget && (
        <ReactorsModal targetId={reactorsModalTarget} onClose={() => setReactorsModalTarget(null)} />
      )}

      {/* ── Story Preview Modal ── */}
      {storyPreviewImage && (
        <div
          className="_react_modal_overlay"
          onClick={() => {
            setStoryPreviewImage(null);
            if (storyImageRef.current) storyImageRef.current.value = "";
          }}
        >
          <div
            className="_react_modal_box"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 400,
              width: "90%",
              padding: 0,
              overflow: "hidden",
            }}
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
                Create Story
              </h4>
              <button
                className="_react_modal_close"
                onClick={() => {
                  setStoryPreviewImage(null);
                  if (storyImageRef.current) storyImageRef.current.value = "";
                }}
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

            <div
              style={{
                background: "#000",
                position: "relative",
                height: 450,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={URL.createObjectURL(storyPreviewImage)}
                alt="Story Preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            </div>

            <div
              style={{
                padding: "16px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    background: "rgba(24,144,255,0.1)",
                    color: "#1890FF",
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <h5 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                    Friends Only
                  </h5>
                  <p
                    style={{ margin: 0, fontSize: 12, color: "var(--color7)" }}
                  >
                    Only your friends will be able to see this story.
                  </p>
                </div>
              </div>

              <button
                onClick={handlePublishStory}
                disabled={isCreatingStory}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: 8,
                  border: "none",
                  background: "#1890FF",
                  color: "#fff",
                  fontWeight: 600,
                  cursor: isCreatingStory ? "not-allowed" : "pointer",
                  opacity: isCreatingStory ? 0.7 : 1,
                }}
              >
                {isCreatingStory ? "Sharing..." : "Share to Story"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── POST CARD COMPONENT ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PostCard({
  post,
  currentUserId,
  setReactorsModalTarget,
}: {
  post: any;
  currentUserId: string;
  setReactorsModalTarget: (id: string | null) => void;
}) {
  const [showDrop, setShowDrop] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const dropRef = useRef<HTMLDivElement>(null);

  const [toggleReaction] = useToggleReactionMutation();
  const [toggleSave] = useToggleSavePostMutation();
  const [deletePost] = useDeletePostMutation();
  const [toggleVisibility] = useToggleVisibilityMutation();
  const [sharePost] = useSharePostMutation();
  const [addComment] = useAddCommentMutation();

  const { data: commentsData } = useGetPostCommentsQuery(
    { postId: post._id, page: 1, limit: 10 },
    { skip: !showComments },
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const comments = (commentsData as any)?.comments || [];

  useEffect(() => {
    function close(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node))
        setShowDrop(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const currentReaction = REACTIONS.find((r) => r.key === post.userReaction);
  const isOwner = post.author?._id === currentUserId;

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

  const handleDelete = async () => {
    try {
      await deletePost(post._id).unwrap();
      toast.success("Post deleted!");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleToggleVisibility = async () => {
    try {
      await toggleVisibility(post._id).unwrap();
      toast.success(
        `Post is now ${post.visibility === "public" ? "private" : "public"}`,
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
        {/* Post header */}
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img
                src={
                  post.author?.profilePicture || "/assets/images/profile.png"
                }
                alt=""
                className="_post_img"
                style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }}
              />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">
                {post.author?.firstName} {post.author?.lastName}
              </h4>
              <p className="_feed_inner_timeline_post_box_para">
                {formatTimeAgo(post.createdAt)} ·{" "}
                <a href="#">
                  {post.visibility === "public" ? "Public" : "Private"}
                </a>
                {post.sharedFrom && (
                  <span className="_shared_badge"> · Shared post</span>
                )}
              </p>
            </div>
          </div>
          <div
            className="_feed_inner_timeline_post_box_dropdown"
            style={{ position: "relative" }}
            ref={dropRef}
          >
            <button
              className="_feed_timeline_post_dropdown_link"
              onClick={() => setShowDrop((p) => !p)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="4"
                height="17"
                fill="none"
                viewBox="0 0 4 17"
              >
                <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
              </svg>
            </button>
            <div
              className={`_feed_timeline_dropdown${showDrop ? " show" : ""}`}
            >
              <ul className="_feed_timeline_dropdown_list">
                <li className="_feed_timeline_dropdown_item">
                  <button
                    onClick={handleSave}
                    className="_feed_timeline_dropdown_link"
                    style={{
                      background: "none",
                      border: "none",
                      width: "100%",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        fill="none"
                        viewBox="0 0 18 18"
                      >
                        <path
                          stroke="#1890FF"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.2"
                          d="M14.25 15.75L9 12l-5.25 3.75v-12a1.5 1.5 0 011.5-1.5h7.5a1.5 1.5 0 011.5 1.5v12z"
                        />
                      </svg>
                    </span>
                    {post.isSaved ? "Unsave Post" : "Save Post"}
                  </button>
                </li>
                {isOwner && (
                  <>
                    <li className="_feed_timeline_dropdown_item">
                      <button
                        onClick={handleToggleVisibility}
                        className="_feed_timeline_dropdown_link"
                        style={{
                          background: "none",
                          border: "none",
                          width: "100%",
                          textAlign: "left",
                          cursor: "pointer",
                        }}
                      >
                        <span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            fill="none"
                            viewBox="0 0 18 18"
                          >
                            <path
                              stroke="#1890FF"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.2"
                              d="M8.25 3H3a1.5 1.5 0 00-1.5 1.5V15A1.5 1.5 0 003 16.5h10.5A1.5 1.5 0 0015 15V9.75M13.875 1.875a1.591 1.591 0 112.25 2.25L9 11.25 6 12l.75-3 7.125-7.125z"
                            />
                          </svg>
                        </span>
                        Make{" "}
                        {post.visibility === "public" ? "Private" : "Public"}
                      </button>
                    </li>
                    <li className="_feed_timeline_dropdown_item">
                      <button
                        onClick={handleDelete}
                        className="_feed_timeline_dropdown_link"
                        style={{
                          background: "none",
                          border: "none",
                          width: "100%",
                          textAlign: "left",
                          cursor: "pointer",
                          color: "#ff4d4f",
                        }}
                      >
                        <span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            fill="none"
                            viewBox="0 0 18 18"
                          >
                            <path
                              stroke="#ff4d4f"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.2"
                              d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5z"
                            />
                          </svg>
                        </span>
                        Delete
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Post body */}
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

        {/* Shared post preview */}
        {post.sharedFrom && (
          <div
            style={{
              border: "1px solid var(--bcolor2)",
              borderRadius: 8,
              padding: 12,
              marginTop: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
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
                <strong style={{ fontSize: 13 }}>
                  {post.sharedFrom.author?.firstName}{" "}
                  {post.sharedFrom.author?.lastName}
                </strong>
                <p style={{ fontSize: 11, color: "#999", margin: 0 }}>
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

      {/* Reactions count row */}
      <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
        <div className="_feed_inner_timeline_total_reacts_image" onClick={() => setReactorsModalTarget(post._id)} style={{ cursor: "pointer" }}>
          {post.reactionsCount > 0 && (
            <span style={{ textDecoration: "underline", color: "#1890FF", margin: 0, fontSize: 14 }}>
              {post.reactionsCount} {post.reactionsCount > 1 ? "Reactions" : "Reaction"}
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

      {/* Reaction buttons */}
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

      {/* Comments section */}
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
              <CommentItem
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

/* ── COMMENT ITEM ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CommentItem({ comment, postId }: { comment: any; postId: string }) {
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
            style={{ borderRadius: "50%", objectFit: "cover" }}
          />
        </a>
      </div>
      <div className="_comment_area">
        <div className="_comment_details" style={{ background: "#F0F2F5", borderRadius: "18px", padding: "8px 12px", display: "inline-block", backgroundColor: "var(--bg1)", marginBottom: 4 }}>
          <div className="_comment_name" style={{ margin: 0 }}>
            <a href="#">
              <h4 className="_comment_name_title" style={{ fontSize: 13, fontWeight: 600 }}>
                {comment.author?.firstName} {comment.author?.lastName}
              </h4>
            </a>
          </div>
          <div className="_comment_status" style={{ margin: 0 }}>
            <p className="_comment_status_text" style={{ fontSize: 15, margin: 0 }}>{comment.text}</p>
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

/* ── STORY VIEWER ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function StoryViewerComponent({
  flatStories,
  index,
  onClose,
  onChange,
}: {
  flatStories: { author: any; story: any }[];
  index: number;
  onClose: () => void;
  onChange: (idx: number) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [viewStory] = useViewStoryMutation();
  const current = flatStories[index];
  const DURATION = 5000;

  useEffect(() => {
    if (current?.story?._id) {
      viewStory(current.story._id);
    }
  }, [current?.story?._id, viewStory]);

  useEffect(() => {
    setProgress(0);
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const p = (elapsed / DURATION) * 100;
      if (p >= 100) {
        clearInterval(interval);
        if (index < flatStories.length - 1) onChange(index + 1);
        else onClose();
      } else {
        setProgress(p);
      }
    }, 50);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < flatStories.length - 1)
        onChange(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onChange(index - 1);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [index, flatStories.length, onClose, onChange]);

  if (!current) return null;

  return (
    <div className="_story_viewer_overlay" onClick={onClose}>
      <div
        className="_story_viewer_wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="_story_nav_btn"
          onClick={() => index > 0 && onChange(index - 1)}
          disabled={index === 0}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            fill="none"
            viewBox="0 0 9 8"
            style={{ transform: "rotate(180deg)" }}
          >
            <path
              fill="#fff"
              d="M8 4l.366-.341.318.341-.318.341L8 4zm-7 .5a.5.5 0 010-1v1zM5.566.659l2.8 3-.732.682-2.8-3L5.566.66zm2.8 3.682l-2.8 3-.732-.682 2.8-3 .732.682zM8 4.5H1v-1h7v1z"
            />
          </svg>
        </button>
        <div className="_story_viewer_box">
          <div className="_story_progress_bar_row">
            {flatStories.map((_, i) => (
              <div key={i} className="_story_progress_track">
                <div
                  className="_story_progress_fill"
                  style={{
                    width:
                      i < index ? "100%" : i === index ? `${progress}%` : "0%",
                  }}
                />
              </div>
            ))}
          </div>
          <div className="_story_viewer_header">
            <div className="_story_viewer_user">
              <img
                src={
                  current.author?.profilePicture || "/assets/images/profile.png"
                }
                alt=""
                className="_story_viewer_avatar"
                style={{ borderRadius: "50%", objectFit: "cover" }}
              />
              <span className="_story_viewer_name">
                {current.author?.firstName} {current.author?.lastName}
              </span>
              <span className="_story_viewer_time">
                {formatTimeAgo(current.story.createdAt)}
              </span>
            </div>
            <button className="_story_viewer_close" onClick={onClose}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="_story_viewer_img_wrap">
            <img
              src={current.story.image}
              alt=""
              className="_story_viewer_img"
            />
          </div>
        </div>
        <button
          className="_story_nav_btn"
          onClick={() => index < flatStories.length - 1 && onChange(index + 1)}
          disabled={index === flatStories.length - 1}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            fill="none"
            viewBox="0 0 9 8"
          >
            <path
              fill="#fff"
              d="M8 4l.366-.341.318.341-.318.341L8 4zm-7 .5a.5.5 0 010-1v1zM5.566.659l2.8 3-.732.682-2.8-3L5.566.66zm2.8 3.682l-2.8 3-.732-.682 2.8-3 .732.682zM8 4.5H1v-1h7v1z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
