"use client";

import { useState } from "react";
import Link from "next/link";
import AppNav from "../components/AppNav";
import ProtectedProvider from "@/src/Provider/ProtectedProvider";
import { useGetFriendsQuery, useGetPendingRequestsQuery, useAcceptFriendRequestMutation, useRejectFriendRequestMutation, useUnfriendMutation, useSendFriendRequestMutation } from "@/src/redux/features/friend/friendApi";
import { useGetAllUsersQuery } from "@/src/redux/features/user/userApi";
import { toast } from "sonner";

export default function FriendsPage() {
  return (
    <ProtectedProvider>
      <FriendsContent />
    </ProtectedProvider>
  );
}

function FriendsContent() {
  const [activeTab, setActiveTab] = useState<"requests" | "suggestions" | "friends">("requests");

  // API hooks
  const { data: pendingData } = useGetPendingRequestsQuery({ page: 1, limit: 20 });
  const { data: friendsData } = useGetFriendsQuery({ page: 1, limit: 50 });
  const { data: allUsersData } = useGetAllUsersQuery(undefined);
  const [acceptRequest] = useAcceptFriendRequestMutation();
  const [rejectRequest] = useRejectFriendRequestMutation();
  const [unfriend] = useUnfriendMutation();
  const [sendRequest] = useSendFriendRequestMutation();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pendingRequests = (pendingData as any)?.requests || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const friends = (friendsData as any)?.friends || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allUsers = (allUsersData as any[]) || [];

  const handleAccept = async (requestId: string) => {
    try {
      await acceptRequest(requestId).unwrap();
      toast.success("Friend request accepted!");
    } catch { toast.error("Failed to accept"); }
  };

  const handleReject = async (requestId: string) => {
    try {
      await rejectRequest(requestId).unwrap();
      toast.success("Friend request declined");
    } catch { toast.error("Failed to decline"); }
  };

  const handleUnfriend = async (friendshipId: string) => {
    try {
      await unfriend(friendshipId).unwrap();
      toast.success("Unfriended successfully");
    } catch { toast.error("Failed to unfriend"); }
  };

  const handleSendRequest = async (userId: string) => {
    try {
      await sendRequest(userId).unwrap();
      toast.success("Friend request sent!");
    } catch { toast.error("Failed to send request"); }
  };

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <AppNav activePage="friends" />

        <div className="container">
          <div className="_layout_inner_wrap">
            <div className="row">

              {/* ─── LEFT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_left_sidebar_wrap">
                  <div className="_layout_left_sidebar_inner">
                    <div className="_left_inner_area_explore _padd_t24 _padd_b6 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <h4 className="_left_inner_area_explore_title _title5 _mar_b24">Friends</h4>
                      <ul className="_left_inner_area_explore_list">
                        {[
                          { label: "Friend Requests", count: pendingRequests.length, tab: "requests" as const },
                          { label: "People You May Know", count: allUsers.length, tab: "suggestions" as const },
                          { label: "All Friends", count: friends.length, tab: "friends" as const },
                        ].map(item => (
                          <li key={item.tab} className="_left_inner_area_explore_item">
                            <button
                              type="button"
                              className={`_left_inner_area_explore_link _friends_tab_btn${activeTab === item.tab ? " _friends_tab_active" : ""}`}
                              onClick={() => setActiveTab(item.tab)}
                              style={{ background: "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                              </svg>
                              {item.label}
                              <span className="_friends_count_badge">{item.count}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── MAIN CONTENT ─── */}
              <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
                <div className="_layout_middle_wrap">
                  <div className="_feed_inner_area _b_radious6 _padd_t24 _padd_r24 _padd_l24 _padd_b24 _mar_b16">

                    <div className="_friends_section_header _mar_b24">
                      <h4 className="_title5">
                        {activeTab === "requests" && "Friend Requests"}
                        {activeTab === "suggestions" && "People You May Know"}
                        {activeTab === "friends" && "All Friends"}
                      </h4>
                    </div>

                    {/* Friend Requests */}
                    {activeTab === "requests" && (
                      <div className="row">
                        {pendingRequests.length === 0 ? (
                          <div className="col-12" style={{ textAlign: "center", padding: "20px 0" }}>
                            <p style={{ color: "#999" }}>No pending friend requests</p>
                          </div>
                        ) : (
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          pendingRequests.map((req: any) => (
                            <div key={req._id} className="col-xl-6 col-lg-6 col-md-6 col-sm-12 _mar_b16">
                              <div className="_friend_card _b_radious6">
                                <div className="_friend_card_img_wrap">
                                  <img src={req.requester?.profilePicture || "/assets/images/profile.png"} alt={req.requester?.firstName} className="_friend_card_img" style={{ objectFit: "cover" }} />
                                </div>
                                <div className="_friend_card_info">
                                  <h4 className="_friend_card_name">{req.requester?.firstName} {req.requester?.lastName}</h4>
                                  <p className="_friend_card_role">{req.requester?.email}</p>
                                </div>
                                <div className="_friend_card_actions">
                                  <button className="_friend_btn _friend_btn_accept" onClick={() => handleAccept(req._id)}>Confirm</button>
                                  <button className="_friend_btn _friend_btn_decline" onClick={() => handleReject(req._id)}>Delete</button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* Suggestions */}
                    {activeTab === "suggestions" && (
                      <div className="row">
                        {allUsers.length === 0 ? (
                          <div className="col-12" style={{ textAlign: "center", padding: "20px 0" }}>
                            <p style={{ color: "#999" }}>No suggestions available</p>
                          </div>
                        ) : (
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          allUsers.map((person: any) => (
                            <div key={person._id} className="col-xl-6 col-lg-6 col-md-6 col-sm-12 _mar_b16">
                              <div className="_friend_card _b_radious6">
                                <div className="_friend_card_img_wrap">
                                  <img src={person.profilePicture || "/assets/images/profile.png"} alt={person.firstName} className="_friend_card_img" style={{ objectFit: "cover" }} />
                                </div>
                                <div className="_friend_card_info">
                                  <h4 className="_friend_card_name">{person.firstName} {person.lastName}</h4>
                                  <p className="_friend_card_role">{person.workAt || person.email}</p>
                                </div>
                                <div className="_friend_card_actions">
                                  <button className="_friend_btn _friend_btn_accept" onClick={() => handleSendRequest(person._id)}>Add Friend</button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* All Friends */}
                    {activeTab === "friends" && (
                      <div className="_friends_list">
                        {friends.length === 0 ? (
                          <div style={{ textAlign: "center", padding: "20px 0" }}>
                            <p style={{ color: "#999" }}>No friends yet. Start connecting!</p>
                          </div>
                        ) : (
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          friends.map((f: any) => (
                            <div key={f.friendshipId} className="_friend_list_item">
                              <div className="_friend_list_avatar_wrap">
                                <Link href={`/profile?userId=${f.user?._id}`}>
                                  <img src={f.user?.profilePicture || "/assets/images/profile.png"} alt={f.user?.firstName} className="_friend_list_avatar" style={{ objectFit: "cover" }} />
                                </Link>
                              </div>
                              <div className="_friend_list_info">
                                <Link href={`/profile?userId=${f.user?._id}`}>
                                  <h4 className="_friend_list_name">{f.user?.firstName} {f.user?.lastName}</h4>
                                </Link>
                                <p className="_friend_list_role">{f.user?.email}</p>
                              </div>
                              <div className="_friend_list_actions">
                                <button className="_friend_btn _friend_btn_decline" onClick={() => handleUnfriend(f.friendshipId)}>Unfriend</button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                  </div>
                </div>
              </div>

              {/* ─── RIGHT SIDEBAR ─── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <div className="_layout_right_sidebar_wrap">
                  <div className="_layout_right_sidebar_inner">
                    <div className="_right_inner_area_info _padd_t24 _padd_b24 _padd_r24 _padd_l24 _b_radious6 _feed_inner_area">
                      <div className="_right_inner_area_info_content _mar_b24">
                        <h4 className="_right_inner_area_info_content_title _title5">Quick Suggestions</h4>
                      </div>
                      <hr className="_underline" />
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {allUsers.slice(0, 4).map((person: any) => (
                        <div key={person._id} className="_right_inner_area_info_ppl">
                          <div className="_right_inner_area_info_box">
                            <div className="_right_inner_area_info_box_image">
                              <Link href={`/profile?userId=${person._id}`}><img src={person.profilePicture || "/assets/images/profile.png"} alt="" className="_ppl_img" style={{ borderRadius: "50%", objectFit: "cover" }} /></Link>
                            </div>
                            <div className="_right_inner_area_info_box_txt">
                              <Link href={`/profile?userId=${person._id}`}><h4 className="_right_inner_area_info_box_title">{person.firstName} {person.lastName}</h4></Link>
                              <p className="_right_inner_area_info_box_para">{person.workAt || person.email}</p>
                            </div>
                          </div>
                          <div className="_right_info_btn_grp">
                            <button type="button" className="_right_info_btn_link">Ignore</button>
                            <button type="button" className="_right_info_btn_link _right_info_btn_link_active" onClick={() => handleSendRequest(person._id)}>Follow</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
