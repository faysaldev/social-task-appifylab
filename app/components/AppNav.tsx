"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/src/redux/hooks";
import { selectCurrentUser, logout } from "@/src/redux/features/auth/authSlice";
import { useLogoutMutation } from "@/src/redux/features/auth/authApi";
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllAsReadMutation,
} from "@/src/redux/features/notification/notificationApi";
import { useSearchUsersQuery } from "@/src/redux/features/user/userApi";
import { toast } from "sonner";

interface AppNavProps {
  activePage?: "feed" | "friends" | "profile" | "saved";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

export default function AppNav({ activePage = "feed" }: AppNavProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showNotifyDrop, setShowNotifyDrop] = useState(false);
  const [showProfileDrop, setShowProfileDrop] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const notifyRef = useRef<HTMLLIElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [logoutApi] = useLogoutMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  // Notifications
  const { data: notifData } = useGetNotificationsQuery(
    { page: 1, limit: 10 },
    { skip: !user }
  );
  const { data: unreadCount } = useGetUnreadCountQuery(undefined, {
    skip: !user,
    pollingInterval: 30000,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const notifications = (notifData as any)?.notifications || [];

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchResults } = useSearchUsersQuery(debouncedQuery, {
    skip: !debouncedQuery || debouncedQuery.length < 2,
  });

  const handleLogout = useCallback(async () => {
    try {
      await logoutApi(undefined).unwrap();
    } catch {
      // Even if API fails, still clear local state
    }
    dispatch(logout());
    toast.success("Logged out successfully");
    router.push("/login");
  }, [logoutApi, dispatch, router]);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add("_dark_wrapper");
    } else {
      document.body.classList.remove("_dark_wrapper");
    }
  }, [isDarkMode]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifyRef.current && !notifyRef.current.contains(e.target as Node)) {
        setShowNotifyDrop(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileDrop(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`
    : "Guest";
  const profilePic = user?.profilePicture || "/assets/images/profile.png";

  return (
    <>
      {/* ── Dark/Light Mode Toggle ── */}
      <div className="_layout_mode_swithing_btn">
        <button type="button" className="_layout_swithing_btn_link" onClick={() => setIsDarkMode(!isDarkMode)}>
          <div className="_layout_swithing_btn">
            <div className="_layout_swithing_btn_round"></div>
          </div>
          <div className="_layout_change_btn_ic1">
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="16" fill="none" viewBox="0 0 11 16">
              <path fill="#fff" d="M2.727 14.977l.04-.498-.04.498zm-1.72-.49l.489-.11-.489.11zM3.232 1.212L3.514.8l-.282.413zM9.792 8a6.5 6.5 0 00-6.5-6.5v-1a7.5 7.5 0 017.5 7.5h-1zm-6.5 6.5a6.5 6.5 0 006.5-6.5h1a7.5 7.5 0 01-7.5 7.5v-1zm-.525-.02c.173.013.348.02.525.02v1c-.204 0-.405-.008-.605-.024l.08-.997zm-.261-1.83A6.498 6.498 0 005.792 7h1a7.498 7.498 0 01-3.791 6.52l-.495-.87zM5.792 7a6.493 6.493 0 00-2.841-5.374L3.514.8A7.493 7.493 0 016.792 7h-1zm-3.105 8.476c-.528-.042-.985-.077-1.314-.155-.316-.075-.746-.242-.854-.726l.977-.217c-.028-.124-.145-.09.106-.03.237.056.6.086 1.165.131l-.08.997zm.314-1.956c-.622.354-1.045.596-1.31.792a.967.967 0 00-.204.185c-.01.013.027-.038.009-.12l-.977.218a.836.836 0 01.144-.666c.112-.162.27-.3.433-.42.324-.24.814-.519 1.41-.858L3 13.52zM3.292 1.5a.391.391 0 00.374-.285A.382.382 0 003.514.8l-.563.826A.618.618 0 012.702.95a.609.609 0 01.59-.45v1z" />
            </svg>
          </div>
          <div className="_layout_change_btn_ic2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="4.389" stroke="#fff" transform="rotate(-90 12 12)" />
              <path stroke="#fff" strokeLinecap="round" d="M3.444 12H1M23 12h-2.444M5.95 5.95L4.222 4.22M19.778 19.779L18.05 18.05M12 3.444V1M12 23v-2.445M18.05 5.95l1.728-1.729M4.222 19.779L5.95 18.05" />
            </svg>
          </div>
        </button>
      </div>

      {/* ── Desktop Navbar ── */}
      <nav className="navbar navbar-expand-lg navbar-light _header_nav _padd_t10">
        <div className="container _custom_container">
          <div className="_logo_wrap">
            <Link className="navbar-brand" href="/feed">
              <img src="/assets/images/logo.svg" alt="Buddy Script" className="_nav_logo" />
            </Link>
          </div>

          <button className="navbar-toggler bg-light" type="button" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="navbar-collapse d-flex align-items-center" id="navbarMain">
            <div className="_header_form ms-auto" ref={searchRef} style={{ position: "relative" }}>
              <form className="_header_form_grp" onSubmit={e => e.preventDefault()}>
                <svg className="_header_form_svg" xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 17 17">
                  <circle cx="7" cy="7" r="6" stroke="#666" />
                  <path stroke="#666" strokeLinecap="round" d="M16 16l-3-3" />
                </svg>
                <input
                  className="form-control me-2 _inpt1"
                  type="search"
                  placeholder="Search people..."
                  aria-label="Search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                />
              </form>
              {/* Search Results Dropdown */}
              {showSearchResults && debouncedQuery.length >= 2 && (
                <div className="_notification_dropdown show" style={{ minWidth: 280, maxHeight: 300, overflowY: "auto" }}>
                  <div className="_notifications_content" style={{ padding: "12px 16px" }}>
                    <h4 className="_notifications_content_title" style={{ fontSize: 14 }}>Search Results</h4>
                  </div>
                  <div className="_notifications_all" style={{ padding: "0 8px 8px" }}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(searchResults as any[])?.length > 0 ? (
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (searchResults as any[]).map((person: any) => (
                        <Link
                          key={person._id}
                          href={`/profile?userId=${person._id}`}
                          className="_notification_box"
                          style={{ display: "flex", gap: 10, padding: "8px 12px", alignItems: "center", textDecoration: "none", color: "inherit" }}
                          onClick={() => { setShowSearchResults(false); setSearchQuery(""); }}
                        >
                          <div className="_notification_image">
                            <img
                              src={person.profilePicture || "/assets/images/profile.png"}
                              alt=""
                              className="_notify_img"
                              style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
                            />
                          </div>
                          <div className="_notification_txt">
                            <p className="_notification_para" style={{ margin: 0 }}>
                              <span className="_notify_txt_link">{person.firstName} {person.lastName}</span>
                            </p>
                            <div style={{ fontSize: 12, color: "#999" }}>{person.email}</div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div style={{ padding: "12px 16px", color: "#999", fontSize: 13 }}>No results found</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <ul className="navbar-nav mb-2 mb-lg-0 _header_nav_list ms-auto _mar_r8">
              {/* Home */}
              <li className="nav-item _header_nav_item">
                <Link className={`nav-link _header_nav_link${activePage === "feed" ? " _header_nav_link_active" : ""}`} href="/feed">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="21" fill="none" viewBox="0 0 18 21">
                    <path className="_home_active" stroke="#000" strokeWidth="1.5" strokeOpacity=".6" d="M1 9.924c0-1.552 0-2.328.314-3.01.313-.682.902-1.187 2.08-2.196l1.143-.98C6.667 1.913 7.732 1 9 1c1.268 0 2.333.913 4.463 2.738l1.142.98c1.179 1.01 1.768 1.514 2.081 2.196.314.682.314 1.458.314 3.01v4.846c0 2.155 0 3.233-.67 3.902-.669.67-1.746.67-3.901.67H5.57c-2.155 0-3.232 0-3.902-.67C1 18.002 1 16.925 1 14.77V9.924z" />
                    <path className="_home_active" stroke="#000" strokeOpacity=".6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.857 19.341v-5.857a1 1 0 00-1-1H7.143a1 1 0 00-1 1v5.857" />
                  </svg>
                </Link>
              </li>
              {/* Friends */}
              <li className="nav-item _header_nav_item">
                <Link className={`nav-link _header_nav_link${activePage === "friends" ? " _header_nav_link_active" : ""}`} href="/friends">
                  <svg xmlns="http://www.w3.org/2000/svg" width="26" height="20" fill="none" viewBox="0 0 26 20">
                    <path fill="#000" fillOpacity=".6" fillRule="evenodd" d="M12.79 12.15h.429c2.268.015 7.45.243 7.45 3.732 0 3.466-5.002 3.692-7.415 3.707h-.894c-2.268-.015-7.452-.243-7.452-3.727 0-3.47 5.184-3.697 7.452-3.711l.297-.001h.132zm9.343-2.224c2.846.424 3.444 1.751 3.444 2.79 0 .636-.251 1.794-1.931 2.43a.882.882 0 01-1.137-.506.873.873 0 01.51-1.13c.796-.3.796-.633.796-.793 0-.511-.654-.868-1.944-1.06a.878.878 0 01-.741-.996.886.886 0 011.003-.735zm-17.685.735a.878.878 0 01-.742.997c-1.29.19-1.944.548-1.944 1.059 0 .16 0 .491.798.793a.873.873 0 01-.314 1.693.897.897 0 01-.313-.057C.25 16.259 0 15.1 0 14.466c0-1.037.598-2.366 3.446-2.79.485-.06.929.257 1.002.735zM12.789 0c2.96 0 5.368 2.392 5.368 5.33 0 2.94-2.407 5.331-5.368 5.331h-.031a5.329 5.329 0 01-3.782-1.57 5.253 5.253 0 01-1.553-3.764C7.423 2.392 9.83 0 12.789 0zm0 1.75c-1.987 0-3.604 1.607-3.604 3.58a3.526 3.526 0 001.04 2.527 3.58 3.58 0 002.535 1.054l.03.875v-.875c1.987 0 3.605-1.605 3.605-3.58S14.777 1.75 12.789 1.75zm7.27-.607a4.222 4.222 0 013.566 4.172c-.004 2.094-1.58 3.89-3.665 4.181a.88.88 0 01-.994-.745.875.875 0 01.75-.989 2.494 2.494 0 002.147-2.45 2.473 2.473 0 00-2.09-2.443.876.876 0 01-.726-1.005.881.881 0 011.013-.721zm-13.528.72a.876.876 0 01-.726 1.006 2.474 2.474 0 00-2.09 2.446A2.493 2.493 0 005.86 7.762a.875.875 0 11-.243 1.734c-2.085-.29-3.66-2.087-3.664-4.179 0-2.082 1.5-3.837 3.566-4.174a.876.876 0 011.012.72z" clipRule="evenodd" />
                  </svg>
                </Link>
              </li>
              {/* Notifications */}
              <li className="nav-item _header_nav_item" ref={notifyRef} style={{ position: "relative" }}>
                <span className="nav-link _header_nav_link _header_notify_btn" style={{ cursor: "pointer" }}
                  onClick={() => { setShowNotifyDrop(p => !p); setShowProfileDrop(false); }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="22" fill="none" viewBox="0 0 20 22">
                    <path fill="#000" fillOpacity=".6" fillRule="evenodd" d="M7.547 19.55c.533.59 1.218.915 1.93.915.714 0 1.403-.324 1.938-.916a.777.777 0 011.09-.056c.318.284.344.77.058 1.084-.832.917-1.927 1.423-3.086 1.423h-.002c-1.155-.001-2.248-.506-3.077-1.424a.762.762 0 01.057-1.083.774.774 0 011.092.057zM9.527 0c4.58 0 7.657 3.543 7.657 6.85 0 1.702.436 2.424.899 3.19.457.754.976 1.612.976 3.233-.36 4.14-4.713 4.478-9.531 4.478-4.818 0-9.172-.337-9.528-4.413-.003-1.686.515-2.544.973-3.299l.161-.27c.398-.679.737-1.417.737-2.918C1.871 3.543 4.948 0 9.528 0zm0 1.535c-3.6 0-6.11 2.802-6.11 5.316 0 2.127-.595 3.11-1.12 3.978-.422.697-.755 1.247-.755 2.444.173 1.93 1.455 2.944 7.986 2.944 6.494 0 7.817-1.06 7.988-3.01-.003-1.13-.336-1.681-.757-2.378-.526-.868-1.12-1.851-1.12-3.978 0-2.514-2.51-5.316-6.111-5.316z" clipRule="evenodd" />
                  </svg>
                  {(unreadCount as number) > 0 && (
                    <span className="_counting">{unreadCount as number}</span>
                  )}
                  <div className={`_notification_dropdown${showNotifyDrop ? " show" : ""}`}>
                    <div className="_notifications_content">
                      <h4 className="_notifications_content_title">Notifications</h4>
                      <div className="_notification_box_right">
                        <button
                          type="button"
                          className="_notification_box_right_link"
                          onClick={(e) => { e.stopPropagation(); markAllAsRead(undefined); }}
                          title="Mark all as read"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1890FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="_notifications_drop_box">
                      <div className="_notifications_all">
                        {notifications.length > 0 ? (
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          notifications.map((notif: any) => (
                            <div key={notif._id} className="_notification_box" style={{ opacity: notif.isRead ? 0.6 : 1 }}>
                              <div className="_notification_image">
                                <img
                                  src={notif.sender?.profilePicture || "/assets/images/profile.png"}
                                  alt=""
                                  className="_notify_img"
                                  style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}
                                />
                              </div>
                              <div className="_notification_txt">
                                <p className="_notification_para">
                                  <span className="_notify_txt_link">
                                    {notif.sender?.firstName} {notif.sender?.lastName}
                                  </span>{" "}
                                  {notif.message}
                                </p>
                                <div className="_nitification_time">
                                  <span>{formatTimeAgo(notif.createdAt)}</span>
                                </div>
                              </div>
                              {!notif.isRead && (
                                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#1890FF", flexShrink: 0 }}></span>
                              )}
                            </div>
                          ))
                        ) : (
                          <div style={{ padding: "20px 16px", textAlign: "center", color: "#999" }}>
                            No notifications yet
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </span>
              </li>
              {/* Chat */}
              <li className="nav-item _header_nav_item">
                <a className="nav-link _header_nav_link" href="#">
                  <svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" fill="none" viewBox="0 0 23 22">
                    <path fill="#000" fillOpacity=".6" fillRule="evenodd" d="M11.43 0c2.96 0 5.743 1.143 7.833 3.22 4.32 4.29 4.32 11.271 0 15.562C17.145 20.886 14.293 22 11.405 22c-1.575 0-3.16-.33-4.643-1.012-.437-.174-.847-.338-1.14-.338-.338.002-.793.158-1.232.308-.9.307-2.022.69-2.852-.131-.826-.822-.445-1.932-.138-2.826.152-.44.307-.895.307-1.239 0-.282-.137-.642-.347-1.161C-.57 11.46.322 6.47 3.596 3.22A11.04 11.04 0 0111.43 0zm0 1.535A9.5 9.5 0 004.69 4.307a9.463 9.463 0 00-1.91 10.686c.241.592.474 1.17.474 1.77 0 .598-.207 1.201-.39 1.733-.15.439-.378 1.1-.231 1.245.143.147.813-.085 1.255-.235.53-.18 1.133-.387 1.73-.391.597 0 1.161.225 1.758.463 3.655 1.679 7.98.915 10.796-1.881 3.716-3.693 3.716-9.7 0-13.391a9.5 9.5 0 00-6.74-2.77zm4.068 8.867c.57 0 1.03.458 1.03 1.024 0 .566-.46 1.023-1.03 1.023a1.023 1.023 0 11-.01-2.047h.01zm-4.131 0c.568 0 1.03.458 1.03 1.024 0 .566-.462 1.023-1.03 1.023a1.03 1.03 0 01-1.035-1.024c0-.566.455-1.023 1.025-1.023h.01zm-4.132 0c.568 0 1.03.458 1.03 1.024 0 .566-.462 1.023-1.03 1.023a1.022 1.022 0 11-.01-2.047h.01z" clipRule="evenodd" />
                  </svg>
                </a>
              </li>
            </ul>

            {/* Profile with Dropdown */}
            <div className="_header_nav_profile_wrap">
              <div className="_header_nav_profile _nav_before_none" ref={profileRef}>
                <div className="_header_nav_profile_image">
                  <img
                    src={profilePic}
                    alt="Profile"
                    className="_nav_profile_img"
                    style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
                  />
                </div>
                <div className="_header_nav_dropdown"
                  onClick={() => { setShowProfileDrop(p => !p); setShowNotifyDrop(false); }}>
                  <p className="_header_nav_para">{displayName}</p>
                  <button id="_profile_drop_show_btn" className="_header_nav_dropdown_btn" type="button" aria-expanded={showProfileDrop}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="6" fill="none" viewBox="0 0 10 6">
                      <path fill="#112032" d="M5 5l.354.354L5 5.707l-.354-.353L5 5zm4.354-3.646l-4 4-.708-.708 4-4 .708.708zm-4.708 4l-4-4 .708-.708 4 4-.708.708z" />
                    </svg>
                  </button>
                </div>
                <div className={`_nav_profile_dropdown _profile_dropdown${showProfileDrop ? " show" : ""}`}>
                  <div className="_nav_profile_dropdown_info">
                    <div className="_nav_profile_dropdown_image">
                      <img
                        src={profilePic}
                        alt=""
                        className="_nav_drop_img"
                        style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover" }}
                      />
                    </div>
                    <div className="_nav_profile_dropdown_info_txt">
                      <h4 className="_nav_dropdown_title">{displayName}</h4>
                      <Link href="/profile" className="_nav_drop_profile">View Profile</Link>
                    </div>
                  </div>
                  <hr />
                  <ul className="_nav_dropdown_list">
                    <li className="_nav_dropdown_list_item">
                      <Link href="/saved" className="_nav_dropdown_link">
                        <div className="_nav_drop_info">
                          <span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="19" viewBox="0 0 24 24" fill="none" stroke="#377DFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
                            </svg>
                          </span>
                          Saved Posts
                        </div>
                        <button type="button" className="_nav_drop_btn_link">
                          <svg xmlns="http://www.w3.org/2000/svg" width="6" height="10" fill="none" viewBox="0 0 6 10">
                            <path fill="#112032" d="M5 5l.354.354L5.707 5l-.353-.354L5 5zM1.354 9.354l4-4-.708-.708-4 4 .708.708zm4-4.708l-4-4-.708.708 4 4 .708-.708z" opacity=".5" />
                          </svg>
                        </button>
                      </Link>
                    </li>
                    <li className="_nav_dropdown_list_item">
                      <a href="#" className="_nav_dropdown_link">
                        <div className="_nav_drop_info">
                          <span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="19" fill="none" viewBox="0 0 18 19">
                              <path fill="#377DFF" d="M9.584 0c.671 0 1.315.267 1.783.74.468.473.721 1.112.7 1.709l.009.14a.985.985 0 00.136.395c.145.242.382.418.659.488.276.071.57.03.849-.13l.155-.078c1.165-.538 2.563-.11 3.21.991l.58.99a.695.695 0 01.04.081l.055.107c.519 1.089.15 2.385-.838 3.043l-.244.15a1.046 1.046 0 00-.313.339 1.042 1.042 0 00-.11.805c.074.272.255.504.53.66l.158.1c.478.328.823.812.973 1.367.17.626.08 1.292-.257 1.86l-.625 1.022-.094.144c-.735 1.038-2.16 1.355-3.248.738l-.129-.066a1.123 1.123 0 00-.412-.095 1.087 1.087 0 00-.766.31c-.204.2-.317.471-.316.786l-.008.163C11.956 18.022 10.88 19 9.584 19h-1.17c-1.373 0-2.486-1.093-2.484-2.398l-.008-.14a.994.994 0 00-.14-.401 1.066 1.066 0 00-.652-.493 1.12 1.12 0 00-.852.127l-.169.083a2.526 2.526 0 01-1.698.122 2.47 2.47 0 01-1.488-1.154l-.604-1.024-.08-.152a2.404 2.404 0 01.975-3.132l.1-.061c.292-.199.467-.527.467-.877 0-.381-.207-.733-.569-.94l-.147-.092a2.419 2.419 0 01-.724-3.236l.615-.993a2.503 2.503 0 013.366-.912l.126.066c.13.058.269.089.403.09a1.08 1.08 0 001.086-1.068l.008-.185c.049-.57.301-1.106.713-1.513A2.5 2.5 0 018.414 0h1.17zm-.58 6.395c-1.744 0-3.16 1.39-3.16 3.105s1.416 3.105 3.16 3.105c1.744 0 3.16-1.39 3.16-3.105s-1.416-3.105-3.16-3.105z" />
                            </svg>
                          </span>
                          Settings
                        </div>
                        <button type="button" className="_nav_drop_btn_link">
                          <svg xmlns="http://www.w3.org/2000/svg" width="6" height="10" fill="none" viewBox="0 0 6 10">
                            <path fill="#112032" d="M5 5l.354.354L5.707 5l-.353-.354L5 5zM1.354 9.354l4-4-.708-.708-4 4 .708.708zm4-4.708l-4-4-.708.708 4 4 .708-.708z" opacity=".5" />
                          </svg>
                        </button>
                      </a>
                    </li>
                    <li className="_nav_dropdown_list_item">
                      <button onClick={handleLogout} className="_nav_dropdown_link" style={{ background: "none", border: "none", width: "100%", cursor: "pointer" }}>
                        <div className="_nav_drop_info">
                          <span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" fill="none" viewBox="0 0 19 19">
                              <path stroke="#377DFF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6.667 18H2.889A1.889 1.889 0 011 16.111V2.89A1.889 1.889 0 012.889 1h3.778M13.277 14.222L18 9.5l-4.723-4.722M18 9.5H6.667" />
                            </svg>
                          </span>
                          Log Out
                        </div>
                        <span className="_nav_drop_btn_link">
                          <svg xmlns="http://www.w3.org/2000/svg" width="6" height="10" fill="none" viewBox="0 0 6 10">
                            <path fill="#112032" d="M5 5l.354.354L5.707 5l-.353-.354L5 5zM1.354 9.354l4-4-.708-.708-4 4 .708.708zm4-4.708l-4-4-.708.708 4 4 .708-.708z" opacity=".5" />
                          </svg>
                        </span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile Top Menu ── */}
      <div className="_header_mobile_menu">
        <div className="_header_mobile_menu_top_inner">
          <div className="_logo_wrap">
            <Link className="navbar-brand" href="/feed">
              <img src="/assets/images/logo.svg" alt="Buddy Script" className="_nav_logo" />
            </Link>
          </div>
          <div className="_header_mobile_menu_right">
            <a className="_header_mobile_search" href="#">
              <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 17 17">
                <circle cx="7" cy="7" r="6" stroke="#666" />
                <path stroke="#666" strokeLinecap="round" d="M16 16l-3-3" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* ── Mobile Bottom Navigation ── */}
      <div className="_mobile_navigation_bottom_wrapper">
        <div className="container">
          <ul className="_mobile_navigation_bottom_list">
            <li className={`_mobile_navigation_bottom_item${activePage === "feed" ? " _mobile_navigation_bottom_item_active" : ""}`}>
              <Link href="/feed" className={`_mobile_navigation_bottom_link${activePage === "feed" ? " _mobile_navigation_bottom_link_active" : ""}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="21" fill="none" viewBox="0 0 18 21">
                  <path stroke={activePage === "feed" ? "#1890FF" : "#666"} strokeWidth="1.5" d="M1 9.924c0-1.552 0-2.328.314-3.01.313-.682.902-1.187 2.08-2.196l1.143-.98C6.667 1.913 7.732 1 9 1c1.268 0 2.333.913 4.463 2.738l1.142.98c1.179 1.01 1.768 1.514 2.081 2.196.314.682.314 1.458.314 3.01v4.846c0 2.155 0 3.233-.67 3.902-.669.67-1.746.67-3.901.67H5.57c-2.155 0-3.232 0-3.902-.67C1 18.002 1 16.925 1 14.77V9.924z" />
                  <path stroke={activePage === "feed" ? "#1890FF" : "#666"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.857 19.341v-5.857a1 1 0 00-1-1H7.143a1 1 0 00-1 1v5.857" />
                </svg>
                <span>Home</span>
              </Link>
            </li>
            <li className={`_mobile_navigation_bottom_item${activePage === "friends" ? " _mobile_navigation_bottom_item_active" : ""}`}>
              <Link href="/friends" className={`_mobile_navigation_bottom_link${activePage === "friends" ? " _mobile_navigation_bottom_link_active" : ""}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="20" fill="none" viewBox="0 0 26 20">
                  <path fill={activePage === "friends" ? "#1890FF" : "#666"} fillRule="evenodd" d="M12.79 12.15h.429c2.268.015 7.45.243 7.45 3.732 0 3.466-5.002 3.692-7.415 3.707h-.894c-2.268-.015-7.452-.243-7.452-3.727 0-3.47 5.184-3.697 7.452-3.711l.297-.001h.132zM12.789 0c2.96 0 5.368 2.392 5.368 5.33 0 2.94-2.407 5.331-5.368 5.331h-.031a5.329 5.329 0 01-3.782-1.57 5.253 5.253 0 01-1.553-3.764C7.423 2.392 9.83 0 12.789 0z" clipRule="evenodd" />
                </svg>
                <span>Friends</span>
              </Link>
            </li>
            <li className="_mobile_navigation_bottom_item">
              <a href="#" className="_mobile_navigation_bottom_link">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="22" fill="none" viewBox="0 0 20 22">
                  <path fill="#666" fillRule="evenodd" d="M9.527 0c4.58 0 7.657 3.543 7.657 6.85 0 1.702.436 2.424.899 3.19.457.754.976 1.612.976 3.233-.36 4.14-4.713 4.478-9.531 4.478-4.818 0-9.172-.337-9.528-4.413-.003-1.686.515-2.544.973-3.299l.161-.27c.398-.679.737-1.417.737-2.918C1.871 3.543 4.948 0 9.528 0z" clipRule="evenodd" />
                </svg>
                <span>Notifications</span>
              </a>
            </li>
            <li className="_mobile_navigation_bottom_item">
              <a href="#" className="_mobile_navigation_bottom_link">
                <svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" fill="none" viewBox="0 0 23 22">
                  <path fill="#666" fillRule="evenodd" d="M11.43 0c2.96 0 5.743 1.143 7.833 3.22 4.32 4.29 4.32 11.271 0 15.562C17.145 20.886 14.293 22 11.405 22c-1.575 0-3.16-.33-4.643-1.012-.437-.174-.847-.338-1.14-.338-.338.002-.793.158-1.232.308-.9.307-2.022.69-2.852-.131-.826-.822-.445-1.932-.138-2.826.152-.44.307-.895.307-1.239 0-.282-.137-.642-.347-1.161C-.57 11.46.322 6.47 3.596 3.22A11.04 11.04 0 0111.43 0z" clipRule="evenodd" />
                </svg>
                <span>Chat</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
