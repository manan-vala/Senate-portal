import React, { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Calendar,
  BookOpen,
  Bell,
  LogOut,
  Menu,
  Upload,
  HelpCircle,
  CheckCircle2,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  SlidersHorizontal,
  ArrowRight,
  Search,
  Trash2,
  Megaphone,
  X,
  Lock,
  ClipboardCheck,
} from "lucide-react";
import useAgendas from "../../hooks/useAgendas";
import useUpcomingMeeting from "../../hooks/useUpcomingMeeting";
import useMeetings from "../../hooks/useMeetings";
import useNotifications from "../../hooks/useNotifications";
import { resolveUploadUrl } from "../../utils/uploads";
import { publicAsset } from "../../utils/publicAssets";
import { getCurrentUser, getRoleLabel, logout } from "../../utils/auth";
import UserAvatar from "../../components/UserAvatar";
import NotificationDropdown from "../../components/Navbar/NotificationDropdown";
import Footer from "../../components/Footer/Footer";
import {
  MEETING_TYPE,
  meetingTypeSelectOptions,
  normalizeMeetingType,
} from "../../utils/meetingType";
import "./vp-dashboard.css";

// =========================================================================
// VP Dashboard Main Component
// =========================================================================
const VP_Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getCurrentUser();

  // --- Live Backend Hook Calls ---
  // useAgendas: Retrieves all agendas in the system from the backend /api/agendas endpoint
  const {
    agendas,
    loading,
    error,
    stats,
    reviewAgenda,
    deleteAgenda,
    refetch: refetchAgendas,
  } = useAgendas();

  // useUpcomingMeeting: Fetches upcoming/active meeting metadata from the backend
  const {
    upcomingMeeting,
    loading: meetingLoading,
    refetch: refetchUpcoming,
  } = useUpcomingMeeting();

  // useMeetings: Fetches all meetings and handles CRUD / Lifecycle / Announcements
  const {
    meetings,
    loading: meetingsLoading,
    error: meetingsError,
    refetch: refetchMeetings,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    openSubmissions,
    notifyMeetingMembers,
    closeSubmissions,
    scheduleMeeting,
    addAnnouncement,
    removeAnnouncement,
  } = useMeetings();

  // useNotifications: Fetches all system notifications and unread counters, and lets VP announce/broadcast
  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationsError,
    refetch: refetchNotifications,
    markAsRead,
    markAllRead,
    announceMeetingNotifications,
    updateNotification,
    deleteNotification,
  } = useNotifications({ scope: "all", pollMs: 0 });

  // --- Sidebar Responsive Toggle Handlers ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile Drawer (Closed by default)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // Desktop Collapsing (Open by default)

  const toggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(!isSidebarOpen);
    } else {
      setIsSidebarCollapsed(!isSidebarCollapsed);
    }
  };

  // --- View Switcher State ---
  const [activeView, setActiveView] = useState("dashboard"); // 'dashboard' | 'meetings'
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] =
    useState(false);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const notificationRef = useRef(null);

  useEffect(() => {
    if (!isNotificationDropdownOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsNotificationDropdownOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isNotificationDropdownOpen]);

  // --- Notifications Hub Truncation/Slicing Toggles ---
  const [visibleNotifCount, setVisibleNotifCount] = useState(5);
  const [expandedNotifIds, setExpandedNotifIds] = useState([]);

  // --- Edit Notification Modal States ---
  const [isEditNotifModalOpen, setIsEditNotifModalOpen] = useState(false);
  const [editingNotif, setEditingNotif] = useState(null);
  const [editNotifTitle, setEditNotifTitle] = useState("");
  const [editNotifMessage, setEditNotifMessage] = useState("");
  const [editNotifType, setEditNotifType] = useState("GENERAL");
  const [editNotifError, setEditNotifError] = useState(null);
  const [editNotifLoading, setEditNotifLoading] = useState(false);

  // --- Tabs Navigation State ---
  // Controls which categorized list is currently active in the registry card
  const [activeTab, setActiveTab] = useState("senate"); // 'own' | 'gs' | 'senate' | 'finalised'
  const [finaliseLoadingId, setFinaliseLoadingId] = useState(null);

  // --- Create Meeting Modal States ---
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form Fields
  const [mTitle, setMTitle] = useState("");
  const [mNumber, setMNumber] = useState("");
  const [mType, setMType] = useState(MEETING_TYPE.SENATE);
  const [mSubStart, setMSubStart] = useState("");
  const [mSubEnd, setMSubEnd] = useState("");
  const [mDate, setMDate] = useState("");
  const [mTime, setMTime] = useState("05:00 PM");
  const [mVenue, setMVenue] = useState("Students' Activity Centre (SAC)");

  // --- Announcements Modal States ---
  const [isAnnounceModalOpen, setIsAnnounceModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [newAnnounceText, setNewAnnounceText] = useState("");
  const [announceLoading, setAnnounceLoading] = useState(false);
  const [announceError, setAnnounceError] = useState(null);

  // --- Edit Meeting Modal States ---
  const [isEditMeetingModalOpen, setIsEditMeetingModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [editSubDeadline, setEditSubDeadline] = useState("");
  const [editMeetingDate, setEditMeetingDate] = useState("");
  const [editMeetingTime, setEditMeetingTime] = useState("");
  const [editVenue, setEditVenue] = useState("");
  const [editMeetingType, setEditMeetingType] = useState(MEETING_TYPE.SENATE);
  const [editFormError, setEditFormError] = useState(null);
  const [editFormLoading, setEditFormLoading] = useState(false);

  // --- Agenda Review Modal States ---
  const [selectedAgenda, setSelectedAgenda] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewItemNumber, setReviewItemNumber] = useState("");
  const [reviewMergedInto, setReviewMergedInto] = useState("");
  const [reviewVpRemarks, setReviewVpRemarks] = useState("");
  const [reviewFormError, setReviewFormError] = useState(null);
  const [reviewFormLoading, setReviewFormLoading] = useState(false);

  // --- Broadcast Notification Modal States ---
  const [broadcastMeetingId, setBroadcastMeetingId] = useState("");
  const [broadcastTarget, setBroadcastTarget] = useState("all");
  const [broadcastRoles, setBroadcastRoles] = useState([]); // ['senator', 'gs', 'campus_janta']
  const [broadcastEventTypes, setBroadcastEventTypes] = useState([
    "submission_open",
    "deadline",
    "meeting",
  ]);
  const [broadcastCustomText, setBroadcastCustomText] = useState("");
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  const [broadcastError, setBroadcastError] = useState(null);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);
  const [broadcastMeetingNumber, setBroadcastMeetingNumber] = useState("");
  // Fields exposed to VP Notification Hub for optional meeting overrides
  const [broadcastSubStart, setBroadcastSubStart] = useState("");
  const [broadcastSubEnd, setBroadcastSubEnd] = useState("");
  const [broadcastMeetingDate, setBroadcastMeetingDate] = useState("");
  const [broadcastMeetingTime, setBroadcastMeetingTime] = useState("");
  const [broadcastVenue, setBroadcastVenue] = useState("");
  const [broadcastApplyChanges, setBroadcastApplyChanges] = useState(false);
 

  // --- Submitter Roles Filtration Logic ---
  // Memoized: Extracts only the agendas submitted by the VP (Own agendas)
  const ownAgendas = useMemo(() => {
    return agendas.filter(
      (a) => a.submittedBy?.role === "vp" && a.status !== "finalised",
    );
  }, [agendas]);

  // Memoized: Extracts agendas submitted by General Secretaries (GS agendas)
  const gsAgendas = useMemo(() => {
    return agendas.filter(
      (a) => a.submittedBy && a.submittedBy.role === "gs" && a.status !== "finalised",
    );
  }, [agendas]);

  // Memoized: Extracts agendas submitted by Senators (Senate agendas)
  const senateAgendas = useMemo(() => {
    return agendas.filter(
      (a) =>
        a.submittedBy &&
        a.submittedBy.role === "senator" &&
        a.status !== "finalised",
    );
  }, [agendas]);

  const finalisedAgendas = useMemo(() => {
    return agendas.filter((a) => a.status === "finalised");
  }, [agendas]);

  // --- Active Tab Data Separation & Default Sorting ---
  // Separates agendas based on activeTab and automatically sorts them by newest first
  const activeAgendasList = useMemo(() => {
    let list = [];
    if (activeTab === "own") list = ownAgendas;
    else if (activeTab === "gs") list = gsAgendas;
    else if (activeTab === "senate") list = senateAgendas;
    else if (activeTab === "finalised") list = finalisedAgendas;

    if (activeTab === "finalised") {
      return [...list].sort((a, b) => (a.itemNumber ?? 999) - (b.itemNumber ?? 999));
    }

    // Default sorting: Newest created records appear first
    return [...list].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [activeTab, ownAgendas, gsAgendas, senateAgendas, finalisedAgendas]);

  // --- Date Formatter Utility ---
  // Formats ISO date strings into clean "DD MMM YYYY" format (e.g., 25 May 2026)
  const formatDate = (dateString) => {
    if (!dateString) return "TBD";
    const d = new Date(dateString);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDayOfWeek = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", { weekday: "long" });
  };

  const getOrdinalSuffix = (num) => {
    if (!num) return "";
    const s = ["th", "st", "nd", "rd"],
      v = num % 100;
    return s[(v - 20) % 10] || s[v] || s[0];
  };

  // =========================================================================
  // Senate Meetings Lifecycle Actions & Form Handlers
  // =========================================================================

  // --- Create Meeting Handler ---
  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    setFormError(null);

    // Basic Validation
    if (!mTitle.trim() || !mNumber || !mSubStart || !mSubEnd || !mDate) {
      setFormError(
        "Please fill in all required fields (Title, Number, Submission start/end, and Meeting date).",
      );
      return;
    }

    setFormLoading(true);
    try {
      await createMeeting({
        title: mTitle,
        meetingNumber: Number(mNumber),
        meetingType: mType,
        submissionStartDate: new Date(mSubStart).toISOString(),
        submissionDeadline: new Date(mSubEnd).toISOString(),
        meetingDate: new Date(mDate).toISOString(),
        meetingTime: mTime,
        venue: mVenue,
      });

      // Clear Form Fields on Success
      setMTitle("");
      setMNumber("");
      setMType(MEETING_TYPE.SENATE);
      setMSubStart("");
      setMSubEnd("");
      setMDate("");
      setMTime("05:00 PM");
      setMVenue("Students' Activity Centre (SAC)");
      setIsCreateModalOpen(false);

      // Refresh Live Dashboard Counters & Cards
      refetchUpcoming();
    } catch (err) {
      setFormError(err.message || "Failed to create meeting.");
    } finally {
      setFormLoading(false);
    }
  };

  // --- Delete Meeting Handler ---
  const handleDeleteMeeting = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to permanently cancel and delete this meeting? This action cannot be undone.",
      )
    ) {
      try {
        await deleteMeeting(id);
        refetchUpcoming();
      } catch (err) {
        alert(err.message || "Failed to delete meeting.");
      }
    }
  };

  // --- Update Meeting Handler ---
  const handleUpdateMeeting = async (e) => {
    e.preventDefault();
    setEditFormError(null);

    if (!editSubDeadline) {
      setEditFormError("Submission deadline date is required.");
      return;
    }

    setEditFormLoading(true);
    try {
      const payload = {
        submissionDeadline: new Date(editSubDeadline).toISOString(),
      };

      if (editMeetingDate) {
        payload.meetingDate = new Date(editMeetingDate).toISOString();
      }
      if (editMeetingTime) {
        payload.meetingTime = editMeetingTime;
      }
      if (editVenue) {
        payload.venue = editVenue;
      }
      if (editMeetingType) {
        payload.meetingType = editMeetingType;
      }

      await updateMeeting(editingMeeting._id, payload);

      // Close modal and reset fields
      setIsEditMeetingModalOpen(false);
      setEditingMeeting(null);
      setEditSubDeadline("");
      setEditMeetingDate("");
      setEditMeetingTime("");
      setEditVenue("");
      setEditMeetingType(MEETING_TYPE.SENATE);

      // Refresh
      refetchUpcoming();
      refetchNotifications();
    } catch (err) {
      setEditFormError(err.message || "Failed to update meeting.");
    } finally {
      setEditFormLoading(false);
    }
  };

  // --- Post Announcement Handler ---
  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    setAnnounceError(null);

    if (!newAnnounceText.trim()) {
      setAnnounceError("Announcement message cannot be empty.");
      return;
    }

    setAnnounceLoading(true);
    try {
      const updated = await addAnnouncement(
        selectedMeeting._id,
        newAnnounceText,
      );
      setSelectedMeeting(updated); // Sync current modal details
      setNewAnnounceText("");
      refetchUpcoming();
      refetchMeetings();
      refetchNotifications();
      window.dispatchEvent(new Event('notifications:refresh'));
    } catch (err) {
      setAnnounceError(err.message || "Failed to post announcement.");
    } finally {
      setAnnounceLoading(false);
    }
  };

  // --- Remove Announcement Handler ---
  const handleRemoveAnnouncement = async (index) => {
    if (
      window.confirm(
        "Are you sure you want to delete this announcement from the meeting record?",
      )
    ) {
      setAnnounceError(null);
      try {
        const updated = await removeAnnouncement(selectedMeeting._id, index);
        setSelectedMeeting(updated); // Sync current modal details
        refetchUpcoming();
      } catch (err) {
        setAnnounceError(err.message || "Failed to delete announcement.");
      }
    }
  };

  const handleEditOwnAgenda = (agenda) => {
    navigate(`/vp-dashboard/edit-agenda/${agenda._id}`);
  };

  const handleDeleteOwnAgenda = async (agenda) => {
    if (
      !window.confirm(
        `Delete "${agenda.title || 'this agenda'}"? This cannot be undone.`,
      )
    ) {
      return;
    }
    try {
      await deleteAgenda(agenda._id);
      await refetchAgendas();
    } catch (err) {
      alert(err.message || "Failed to delete agenda.");
    }
  };

  const isValidItemNumber = (value) => {
    const num = Number(value);
    return !Number.isNaN(num) && Number.isInteger(num) && num >= 1;
  };

  const handleFinaliseAgenda = async (agenda) => {
    if (!agenda) return;

    const itemNum = agenda.itemNumber ?? (reviewItemNumber ? Number(reviewItemNumber) : null);
    if (itemNum == null || !isValidItemNumber(itemNum)) {
      setSelectedAgenda(agenda);
      setReviewItemNumber(agenda.itemNumber || "");
      setReviewVpRemarks(agenda.vpRemarks || "");
      setReviewMergedInto(agenda.mergedInto || "");
      setIsReviewModalOpen(true);
      setReviewFormError(
        itemNum != null && Number(itemNum) < 1
          ? "Item number must be a positive whole number."
          : "Assign an item number before finalising this agenda.",
      );
      return;
    }

    if (
      !window.confirm(
        `Mark "${agenda.title || agenda.agendaId}" as finalised for the senate meeting?`,
      )
    ) {
      return;
    }

    setFinaliseLoadingId(agenda._id);
    try {
      await reviewAgenda(agenda._id, {
        action: "finalise",
        itemNumber: Number(itemNum),
        ...(agenda.vpRemarks ? { vpRemarks: agenda.vpRemarks } : {}),
      });
      if (selectedAgenda?._id === agenda._id) {
        setIsReviewModalOpen(false);
        setSelectedAgenda(null);
      }
    } catch (err) {
      alert(err.message || "Failed to finalise agenda.");
    } finally {
      setFinaliseLoadingId(null);
    }
  };

  // --- Agenda Review Handler ---
  const handleReviewAgenda = async (action) => {
    if (!selectedAgenda) return;

    setReviewFormLoading(true);
    setReviewFormError(null);
    try {
      const payload = { action };

      if (action === "accept") {
        if (reviewItemNumber) {
          if (!isValidItemNumber(reviewItemNumber)) {
            throw new Error("Item number must be a positive whole number.");
          }
          payload.itemNumber = Number(reviewItemNumber);
        }
      } else if (action === "merge") {
        if (!reviewMergedInto) {
          throw new Error("Please select a target agenda to merge into.");
        }
        payload.mergedInto = reviewMergedInto;
      } else if (action === "finalise") {
        const itemNum = reviewItemNumber
          ? Number(reviewItemNumber)
          : selectedAgenda.itemNumber;
        if (itemNum == null || !isValidItemNumber(itemNum)) {
          throw new Error(
            itemNum != null && Number(itemNum) < 1
              ? "Item number must be a positive whole number."
              : "Item number is required before finalising.",
          );
        }
        payload.itemNumber = Number(itemNum);
      }

      if (reviewVpRemarks.trim()) {
        payload.vpRemarks = reviewVpRemarks;
      }

      await reviewAgenda(selectedAgenda._id, payload);

      // Close Modal and reset inputs
      setIsReviewModalOpen(false);
      setSelectedAgenda(null);
      setReviewItemNumber("");
      setReviewMergedInto("");
      setReviewVpRemarks("");
      if (action === "finalise") {
        setActiveTab("finalised");
      }
    } catch (err) {
      setReviewFormError(err.message || "Failed to submit review.");
    } finally {
      setReviewFormLoading(false);
    }
  };

  // --- Broadcast Notification Handler ---
  const handleBroadcastAnnouncement = async (e) => {
    e.preventDefault();
    setBroadcastError(null);
    setBroadcastSuccess(false);

    if (!broadcastMeetingId && !broadcastMeetingNumber) {
      setBroadcastError("Please provide the target meeting number.");
      return;
    }

    if (broadcastTarget === "roles" && broadcastRoles.length === 0) {
      setBroadcastError("Please select at least one role target audience.");
      return;
    }

    if (broadcastEventTypes.length === 0) {
      setBroadcastError("Please select at least one notification event type.");
      return;
    }

    setBroadcastLoading(true);
    try {
      // Resolve senateId from meeting number if provided
      let senateId = broadcastMeetingId;
      if (!senateId && broadcastMeetingNumber) {
        const found = meetings.find((m) => String(m.meetingNumber) === String(broadcastMeetingNumber));
        if (!found) {
          setBroadcastError("Meeting with provided number not found.");
          setBroadcastLoading(false);
          return;
        }
        senateId = found._id;
      }

      // If requested, apply provided meeting overrides (e.g., extend deadline)
      if (broadcastApplyChanges) {
        const updatePayload = {};
        if (broadcastSubStart) updatePayload.submissionStartDate = new Date(broadcastSubStart).toISOString();
        if (broadcastSubEnd) updatePayload.submissionDeadline = new Date(broadcastSubEnd).toISOString();
        if (broadcastMeetingDate) updatePayload.meetingDate = new Date(broadcastMeetingDate).toISOString();
        if (broadcastMeetingTime) updatePayload.meetingTime = broadcastMeetingTime;
        if (broadcastVenue) updatePayload.venue = broadcastVenue;

        if (Object.keys(updatePayload).length > 0) {
          await updateMeeting(senateId, updatePayload);
          // refresh meeting lists
          refetchUpcoming();
          refetchMeetings();
        }
      }
      const payload = {
        senateId: senateId,
        target: broadcastTarget,
        eventTypes: broadcastEventTypes,
      };

      if (broadcastTarget === "roles") {
        payload.roles = broadcastRoles;
      }

      if (broadcastCustomText.trim()) {
        payload.customText = broadcastCustomText.trim();
      }

      await announceMeetingNotifications(payload);
      setBroadcastSuccess(true);
      refetchNotifications(); // Refresh notifications live list

      // Reset form options
      setTimeout(() => {
        setIsBroadcastModalOpen(false);
        setBroadcastSuccess(false);
        setBroadcastMeetingId("");
        setBroadcastMeetingNumber("");
        setBroadcastTarget("all");
        setBroadcastRoles([]);
        setBroadcastEventTypes(["submission_open", "deadline", "meeting"]);
        setBroadcastCustomText("");
        setBroadcastSubStart("");
        setBroadcastSubEnd("");
        setBroadcastMeetingDate("");
        setBroadcastMeetingTime("");
        setBroadcastVenue("");
        setBroadcastApplyChanges(false);
      }, 1500);
    } catch (err) {
      setBroadcastError(err.message || "Failed to broadcast notifications.");
    } finally {
      setBroadcastLoading(false);
    }
  };

  // --- Notifications Hub Helper Event Handlers ---
  const toggleExpandNotif = (id) => {
    if (expandedNotifIds.includes(id)) {
      setExpandedNotifIds(expandedNotifIds.filter((x) => x !== id));
    } else {
      setExpandedNotifIds([...expandedNotifIds, id]);
    }
  };

  const handleDeleteNotification = async (e, id) => {
    e.stopPropagation();
    if (
      window.confirm(
        "Are you sure you want to permanently delete this notification? This action cannot be undone.",
      )
    ) {
      try {
        await deleteNotification(id);
      } catch (err) {
        alert(err.message || "Failed to delete notification.");
      }
    }
  };

  const handleOpenEditNotif = (e, notif) => {
    e.stopPropagation();
    setEditingNotif(notif);
    setEditNotifTitle(notif.title || "");
    setEditNotifMessage(notif.message || "");
    setEditNotifType(notif.type || "GENERAL");
    setIsEditNotifModalOpen(true);
  };

  const handleSaveEditNotif = async (e) => {
    e.preventDefault();
    setEditNotifError(null);
    if (!editNotifTitle.trim() || !editNotifMessage.trim()) {
      setEditNotifError("Title and message are required.");
      return;
    }
    setEditNotifLoading(true);
    try {
      await updateNotification(editingNotif._id, {
        title: editNotifTitle,
        message: editNotifMessage,
        type: editNotifType,
      });
      setIsEditNotifModalOpen(false);
      setEditingNotif(null);
    } catch (err) {
      setEditNotifError(err.message || "Failed to update notification.");
    } finally {
      setEditNotifLoading(false);
    }
  };

  return (
    // MAIN WRAPPER CONTAINER: Implements flexbox for the sidebar and main body panels
    <div
      className={`vp-dashboard-wrapper ${isSidebarCollapsed ? "collapsed" : ""} ${isSidebarOpen ? "mobile-open" : ""}`}
    >
      {/* Mobile Responsive Drawer Backdrop */}
      {isSidebarOpen && (
        <div
          className="vp-sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* ==========================================
          SECTION A: LEFT SIDEBAR NAVIGATION PANEL
          ========================================== */}
      <aside className="vp-sidebar">
        {/* Brand/Logo Sub-section: Portal title and visual badge */}
        <div className="vp-sidebar-brand">
          <img
            src={publicAsset('images/iitg_logo.png')}
            alt="IITG Logo"
            className="vp-brand-logo"
          />
          <div className="vp-brand-text">
            <h2>Senate Portal</h2>
            <p>Vice President Panel</p>
          </div>
        </div>

        {/* Sidebar Nav Links Sub-section: Grouped menus with Lucide icons */}
        <nav className="vp-sidebar-menu">
          {/* Home Group: Standard entrypoint */}
          <div className="vp-menu-group">
            <span className="vp-menu-group-title">Home</span>
            <ul className="vp-menu-list">
              <li>
                <span
                  className={`vp-menu-link ${location.pathname === "/vp-dashboard" || location.pathname === "/vp-dashboard/" ? "active" : ""}`}
                  onClick={() => {
                    setIsSidebarOpen(false);
                    navigate("/vp-dashboard");
                  }}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </span>
              </li>
            </ul>
          </div>

          {/* Agenda Group: Includes submission form and personal lists */}
          <div className="vp-menu-group">
            <span className="vp-menu-group-title">Agenda Management</span>
            <ul className="vp-menu-list">
              <li>
                <span
                  className={`vp-menu-link ${location.pathname.startsWith("/vp-dashboard/submit-agenda") ? "active" : ""}`}
                  onClick={() => {
                    setIsSidebarOpen(false);
                    navigate("/vp-dashboard/submit-agenda");
                  }}
                >
                  <Plus size={18} />
                  Submit Agenda
                </span>
              </li>
              <li>
                <span
                  className={`vp-menu-link ${location.pathname.startsWith("/vp-dashboard/review-agendas") ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab("senate");
                    setIsSidebarOpen(false);
                    navigate("/vp-dashboard/review-agendas");
                  }}
                >
                  <ClipboardCheck size={18} />
                  Review Agendas
                </span>
              </li>
              <li>
                <span
                  className={`vp-menu-link ${location.pathname.startsWith("/vp-dashboard/my-agendas") || location.pathname.startsWith("/vp-dashboard/edit-agenda") ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab("own");
                    setIsSidebarOpen(false);
                    navigate("/vp-dashboard/my-agendas");
                  }}
                >
                  <FileText size={18} />
                  My Agendas
                </span>
              </li>
            </ul>
          </div>

          {/* Meetings Group: Scheduling, reviews, and post-meeting drafts */}
          <div className="vp-menu-group">
            <span className="vp-menu-group-title">Senate Meetings</span>
            <ul className="vp-menu-list">
              <li>
                <span
                  className={`vp-menu-link ${location.pathname.startsWith("/vp-dashboard/manage-meetings") ? "active" : ""}`}
                  onClick={() => navigate("/vp-dashboard/manage-meetings")}
                >
                  <Calendar size={18} />
                  Manage Meetings
                </span>
              </li>
              <li>
                <span
                  className={`vp-menu-link ${location.pathname.startsWith("/vp-dashboard/upload-minutes") ? "active" : ""}`}
                  onClick={() => navigate("/vp-dashboard/upload-minutes")}
                >
                  <Upload size={18} />
                  Upload minutes of meet
                </span>
              </li>
              <li>
                <span className="vp-menu-link">
                  <BookOpen size={18} />
                  Meeting Discussions
                </span>
              </li>
            </ul>
          </div>

          {/* Notifications Group */}
          <div className="vp-menu-group">
            <span className="vp-menu-group-title">System Alerts</span>
            <ul className="vp-menu-list">
              <li>
                <span
                  className={`vp-menu-link ${location.pathname.startsWith("/vp-dashboard/notification") ? "active" : ""}`}
                  onClick={() => navigate("/vp-dashboard/notification")}
                >
                  <Bell size={18} />
                  Notifications Hub
                  {unreadCount > 0 && (
                    <span
                      className="vp-tab-count"
                      style={{
                        marginLeft: "auto",
                        backgroundColor: "#ef4444",
                        color: "#fff",
                      }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </span>
              </li>
            </ul>
          </div>
        </nav>

      </aside>

      {/* ==========================================
          SECTION B: RIGHT-HAND SIDE MAIN CONTENT WRAPPER
          ========================================== */}
      <main className="vp-main-panel">
        {/* Header/Navbar Sub-section: Brand banner, notifications, and profile details */}
        <header className="vp-header">
          {/* Header Left: Responsive toggle and council label */}
          <div className="vp-header-left">
            <button className="vp-toggle-btn" onClick={toggleSidebar}>
              <Menu size={22} />
            </button>
          </div>

          {/* Header Right: Stateful Notification Bell & User profile card */}
          <div className="vp-header-right">
            <div className="vp-notification-wrap" ref={notificationRef}>
              {isNotificationDropdownOpen && (
                <button
                  type="button"
                  className="vp-notification-backdrop"
                  aria-label="Close notifications"
                  onClick={() => setIsNotificationDropdownOpen(false)}
                />
              )}
              <button
                type="button"
                className={`vp-notification-btn${isNotificationDropdownOpen ? " is-open" : ""}`}
                onClick={() =>
                  setIsNotificationDropdownOpen((open) => !open)
                }
                title="Notifications"
                aria-expanded={isNotificationDropdownOpen}
                aria-haspopup="dialog"
              >
                <Bell size={20} strokeWidth={2} />
                {unreadCount > 0 && (
                  <span className="vp-notification-badge">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              <NotificationDropdown
                isOpen={isNotificationDropdownOpen}
                placement="vp"
                title="System Notifications"
                subtitle={
                  notifications.length > 0
                    ? `${notifications.length} alert${notifications.length === 1 ? "" : "s"} in hub`
                    : "No alerts sent yet"
                }
                notifications={notifications}
                unreadCount={unreadCount}
                loading={notificationsLoading}
                error={notificationsError}
                showRecipient
                headerActions={
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[0.72rem] font-semibold text-white transition-colors hover:bg-white/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsNotificationDropdownOpen(false);
                      setIsBroadcastModalOpen(true);
                    }}
                  >
                    <Megaphone size={13} />
                    Broadcast
                  </button>
                }
                onMarkAllRead={markAllRead}
                onMarkRead={markAsRead}
                onDelete={deleteNotification}
                onRetry={refetchNotifications}
                onSubmitNow={(notif, meetingId) => {
                  if (!notif.isRead) markAsRead(notif._id);
                  setIsNotificationDropdownOpen(false);
                  if (meetingId) {
                    localStorage.setItem("pendingMeetingId", meetingId);
                    navigate(
                      `/vp-dashboard/submit-agenda?meetingId=${encodeURIComponent(meetingId)}`,
                    );
                  } else {
                    navigate("/vp-dashboard/submit-agenda");
                  }
                }}
                footerLeftLabel="Open notification hub"
                onGoHome={() => {
                  setIsNotificationDropdownOpen(false);
                  navigate("/vp-dashboard/notification");
                }}
              />
            </div>

            <div className="vp-user-profile">
              <UserAvatar
                name={currentUser?.name}
                className="vp-avatar"
                style={{ width: 40, height: 40, fontSize: '0.85rem' }}
              />
              <div className="vp-user-info">
                <span className="vp-user-name">{currentUser?.name || "Senate Member"}</span>
                <span className="vp-user-role">{getRoleLabel(currentUser?.role)}</span>
              </div>
            </div>

            <button
              type="button"
              className="vp-header-logout-btn"
              onClick={() => logout()}
              title="Sign out"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Workspace Container: Grid layout hosting stats, registries, and widgets */}
        <div className="vp-workspace">
          <Outlet
            context={{
              // Agendas hooks/data
              agendas,
              loading,
              error,
              stats,
              ownAgendas,
              gsAgendas,
              senateAgendas,
              finalisedAgendas,
              activeAgendasList,
              activeTab,
              setActiveTab,
              reviewAgenda,
              refetchAgendas,
              deleteAgenda,
              handleEditOwnAgenda,
              handleDeleteOwnAgenda,
              handleFinaliseAgenda,
              finaliseLoadingId,

              // Upcoming meetings hook/data
              upcomingMeeting,
              meetingLoading,
              refetchUpcoming,

              // All meetings CRUD hooks/data
              meetings,
              meetingsLoading,
              meetingsError,
              refetchMeetings,
              createMeeting,
              updateMeeting,
              deleteMeeting,
              openSubmissions,
              notifyMeetingMembers,
              closeSubmissions,
              scheduleMeeting,
              addAnnouncement,
              removeAnnouncement,

              // Notifications hooks/data
              notifications,
              unreadCount,
              notificationsLoading,
              notificationsError,
              refetchNotifications,
              markAsRead,
              markAllRead,
              announceMeetingNotifications,
              updateNotification,
              deleteNotification,

              // Current session user
              currentUser,

              // General states & navigation
              navigate,
              formatDate,
              getDayOfWeek,
              getOrdinalSuffix,

              // Selected state handlers
              setSelectedAgenda,
              setReviewItemNumber,
              setReviewVpRemarks,
              setReviewMergedInto,
              setIsReviewModalOpen,
              setSelectedMeeting,
              setIsAnnounceModalOpen,

              // Manage details edit meeting modal state handlers
              setEditingMeeting,
              setEditSubDeadline,
              setEditMeetingDate,
              setEditMeetingTime,
              setEditVenue,
              setEditMeetingType,
              setIsEditMeetingModalOpen,
              setIsCreateModalOpen,

              // Notification details modal/form state handlers
              expandedNotifIds,
              setExpandedNotifIds,
              visibleNotifCount,
              setVisibleNotifCount,
              toggleExpandNotif,
              handleOpenEditNotif,
              handleDeleteNotification,

              // Broadcast states
              broadcastMeetingId,
              setBroadcastMeetingId,
              broadcastMeetingNumber,
              setBroadcastMeetingNumber,
              broadcastTarget,
              setBroadcastTarget,
              broadcastRoles,
              setBroadcastRoles,
              broadcastEventTypes,
              setBroadcastEventTypes,
              broadcastCustomText,
              setBroadcastCustomText,
              broadcastLoading,
              broadcastSuccess,
              broadcastError,
              broadcastSubStart,
              setBroadcastSubStart,
              broadcastSubEnd,
              setBroadcastSubEnd,
              broadcastMeetingDate,
              setBroadcastMeetingDate,
              broadcastMeetingTime,
              setBroadcastMeetingTime,
              broadcastVenue,
              setBroadcastVenue,
              broadcastApplyChanges,
              setBroadcastApplyChanges,
              handleBroadcastAnnouncement,
            }}
          />

          {/* ==========================================
              SECTION C: CREATE MEETING FORM DIALOG MODAL
              ========================================== */}
          {isCreateModalOpen && (
            <div className="vp-modal-overlay">
              <div className="vp-modal-content">
                <div className="vp-modal-header">
                  <h3>Create New Senate Meeting</h3>
                  <button
                    className="vp-modal-close-btn"
                    onClick={() => setIsCreateModalOpen(false)}
                  >
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleCreateMeeting}>
                  <div className="vp-modal-body">
                    {formError && (
                      <div
                        className="vp-loading-state"
                        style={{
                          color: "#ef4444",
                          padding: "0 0 16px 0",
                          alignItems: "flex-start",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.8rem",
                            fontWeight: 600,
                          }}
                        >
                          Error: {formError}
                        </p>
                      </div>
                    )}

                    <div className="vp-form-group">
                      <label>Meeting Title *</label>
                      <input
                        type="text"
                        className="vp-input"
                        placeholder="e.g. 2nd Students' Senate Meeting"
                        value={mTitle}
                        onChange={(e) => setMTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="vp-form-row">
                      <div className="vp-form-group">
                        <label>Meeting Number *</label>
                        <input
                          type="number"
                          className="vp-input"
                          placeholder="e.g. 2"
                          value={mNumber}
                          onChange={(e) => setMNumber(e.target.value)}
                          required
                        />
                      </div>
                      <div className="vp-form-group">
                        <label>Meeting Type *</label>
                        <select
                          className="vp-select"
                          value={mType}
                          onChange={(e) => setMType(e.target.value)}
                        >
                          {meetingTypeSelectOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label} — {opt.description}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="vp-form-row">
                      <div className="vp-form-group">
                        <label>Submission Opens *</label>
                        <input
                          type="datetime-local"
                          className="vp-input"
                          value={mSubStart}
                          onChange={(e) => setMSubStart(e.target.value)}
                          required
                        />
                      </div>
                      <div className="vp-form-group">
                        <label>Submission Deadline *</label>
                        <input
                          type="datetime-local"
                          className="vp-input"
                          value={mSubEnd}
                          onChange={(e) => setMSubEnd(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="vp-form-row">
                      <div className="vp-form-group">
                        <label>Meeting Date *</label>
                        <input
                          type="date"
                          className="vp-input"
                          value={mDate}
                          onChange={(e) => setMDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="vp-form-group">
                        <label>Meeting Time</label>
                        <input
                          type="text"
                          className="vp-input"
                          value={mTime}
                          onChange={(e) => setMTime(e.target.value)}
                          placeholder="e.g. 05:00 PM"
                        />
                      </div>
                    </div>

                    <div className="vp-form-group">
                      <label>Venue Location</label>
                      <input
                        type="text"
                        className="vp-input"
                        value={mVenue}
                        onChange={(e) => setMVenue(e.target.value)}
                        placeholder="Students' Activity Centre (SAC)"
                      />
                    </div>
                  </div>

                  <div className="vp-modal-footer">
                    <button
                      type="button"
                      className="vp-btn vp-btn-secondary"
                      onClick={() => setIsCreateModalOpen(false)}
                      disabled={formLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="vp-btn vp-btn-primary"
                      disabled={formLoading}
                    >
                      {formLoading ? "Creating..." : "Create Meeting"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION D: ANNOUNCEMENTS/ALERTS MANAGER MODAL
              ========================================== */}
          {isAnnounceModalOpen && selectedMeeting && (
            <div className="vp-modal-overlay">
              <div className="vp-modal-content">
                <div className="vp-modal-header">
                  <div>
                    <h3 style={{ margin: 0 }}>Meeting Announcements</h3>
                    <span
                      style={{
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      #{selectedMeeting.meetingNumber} - {selectedMeeting.title}
                    </span>
                  </div>
                  <button
                    className="vp-modal-close-btn"
                    onClick={() => {
                      setIsAnnounceModalOpen(false);
                      setSelectedMeeting(null);
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="vp-modal-body">
                  {announceError && (
                    <div
                      className="vp-loading-state"
                      style={{
                        color: "#ef4444",
                        padding: "0 0 16px 0",
                        alignItems: "flex-start",
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.8rem",
                          fontWeight: 600,
                        }}
                      >
                        Error: {announceError}
                      </p>
                    </div>
                  )}

                  {/* Announcement Creation Form */}
                  <form
                    onSubmit={handleAddAnnouncement}
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "flex-end",
                    }}
                  >
                    <div
                      className="vp-form-group"
                      style={{ flex: 1, marginBottom: 0 }}
                    >
                      <label>Broadcast New Alert / Announcement</label>
                      <input
                        type="text"
                        className="vp-input"
                        placeholder="e.g. Submissions deadline extended to 29 May!"
                        value={newAnnounceText}
                        onChange={(e) => setNewAnnounceText(e.target.value)}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="vp-btn vp-btn-primary"
                      style={{ height: "41px" }}
                      disabled={announceLoading}
                    >
                      {announceLoading ? "Posting..." : "Broadcast"}
                    </button>
                  </form>

                  {/* Announcements List */}
                  <div style={{ marginTop: "24px" }}>
                    <h4
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        color: "var(--text-muted)",
                        letterSpacing: "0.5px",
                      }}
                    >
                      Active Announcements (
                      {selectedMeeting.announcements
                        ? selectedMeeting.announcements.length
                        : 0}
                      )
                    </h4>

                    {!selectedMeeting.announcements ||
                    selectedMeeting.announcements.length === 0 ? (
                      <p
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-muted)",
                          margin: "12px 0 0 0",
                          textAlign: "center",
                        }}
                      >
                        No announcements posted for this meeting yet.
                      </p>
                    ) : (
                      <ul className="vp-announcements-list">
                        {selectedMeeting.announcements.map((ann, idx) => (
                          <li key={idx} className="vp-announcement-item">
                            <span className="vp-announcement-item-text">
                              {ann}
                            </span>
                            <button
                              className="vp-announcement-delete-btn"
                              onClick={() => handleRemoveAnnouncement(idx)}
                              title="Delete announcement alert"
                            >
                              <Trash2 size={13} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="vp-modal-footer">
                  <button
                    className="vp-btn vp-btn-secondary"
                    onClick={() => {
                      setIsAnnounceModalOpen(false);
                      setSelectedMeeting(null);
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION E: AGENDA REVIEW DETAIL & DECISION MODAL
              ========================================== */}
          {isReviewModalOpen && selectedAgenda && (
            <div className="vp-modal-overlay">
              <div className="vp-modal-content" style={{ maxWidth: "640px" }}>
                <div className="vp-modal-header">
                  <div>
                    <h3 style={{ margin: 0 }}>Review Agenda Submission</h3>
                    <span
                      style={{
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      ID: {selectedAgenda.agendaId || "TBD"} | Submitted{" "}
                      {formatDate(selectedAgenda.createdAt)}
                    </span>
                  </div>
                  <button
                    className="vp-modal-close-btn"
                    onClick={() => {
                      setIsReviewModalOpen(false);
                      setSelectedAgenda(null);
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div
                  className="vp-modal-body"
                  style={{ maxHeight: "70vh", overflowY: "auto" }}
                >
                  {reviewFormError && (
                    <div
                      className="vp-loading-state"
                      style={{
                        color: "#ef4444",
                        padding: "0 0 16px 0",
                        alignItems: "flex-start",
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.8rem",
                          fontWeight: 600,
                        }}
                      >
                        Error: {reviewFormError}
                      </p>
                    </div>
                  )}

                  {/* Agenda Title & Full Description */}
                  <div
                    style={{
                      marginBottom: "20px",
                      borderBottom: "1px solid var(--card-border)",
                      paddingBottom: "16px",
                    }}
                  >
                    <h4
                      style={{
                        margin: "0 0 8px 0",
                        fontSize: "1.05rem",
                        color: "var(--text-primary)",
                        fontWeight: 600,
                      }}
                    >
                      {selectedAgenda.title || "Untitled Agenda"}
                    </h4>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.86rem",
                        color: "var(--text-muted)",
                        lineHeight: "1.5",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selectedAgenda.description || "No description provided."}
                    </p>
                  </div>

                  {/* Agenda Metadata Grid */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: "16px",
                      marginBottom: "20px",
                      backgroundColor: "#f8fafc",
                      padding: "14px",
                      borderRadius: "8px",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        Board / Constituency
                      </span>
                      <span
                        style={{
                          fontSize: "0.84rem",
                          fontWeight: 500,
                          color: "var(--text-primary)",
                        }}
                      >
                        {selectedAgenda.boardOrConstituency}
                      </span>
                    </div>
                    <div>
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        Submitted By
                      </span>
                      <span
                        style={{
                          fontSize: "0.84rem",
                          fontWeight: 500,
                          color: "var(--text-primary)",
                        }}
                      >
                        {selectedAgenda.submittedBy?.name || "Unknown submitter"} (
                        {selectedAgenda.submittedBy?.role || "Senator"})
                      </span>
                    </div>
                    <div>
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        Current Status
                      </span>
                      <span
                        className={`vp-status-badge ${selectedAgenda.status}`}
                        style={{ display: "inline-block", marginTop: "2px" }}
                      >
                        {selectedAgenda.status?.replace("_", " ")}
                      </span>
                    </div>
                    <div>
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        Item Number / Remarks
                      </span>
                      <span
                        style={{
                          fontSize: "0.84rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        {selectedAgenda.itemNumber
                          ? `#${selectedAgenda.itemNumber}`
                          : "None assigned"}
                      </span>
                    </div>
                  </div>

                  {/* Main PDF Document Download link */}
                  <div
                    style={{
                      marginBottom: "20px",
                      borderBottom: "1px solid var(--card-border)",
                      paddingBottom: "16px",
                    }}
                  >
                    <h5
                      style={{
                        margin: "0 0 10px 0",
                        fontSize: "0.84rem",
                        fontWeight: 700,
                        color: "var(--text-primary)",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      Main Document (PDF)
                    </h5>
                    {selectedAgenda.mainDocument ? (
                      selectedAgenda.mainDocumentAvailable !== false ? (
                        <a
                          href={resolveUploadUrl(selectedAgenda.mainDocument)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="vp-btn vp-btn-secondary"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            width: "auto",
                            textDecoration: "none",
                            padding: "10px 16px",
                            fontSize: "0.84rem",
                            backgroundColor: "#eff6ff",
                            color: "#1d4ed8",
                            border: "1px solid #bfdbfe",
                          }}
                        >
                          <FileText size={16} />{" "}
                          {selectedAgenda.mainDocument.toLowerCase().endsWith(".pdf")
                            ? "View & Download Agenda PDF"
                            : "Download Agenda Document"}
                        </a>
                      ) : (
                        <span style={{ fontSize: "0.82rem", color: "#ef4444" }}>
                          {selectedAgenda.mainDocumentInvalid
                            ? "Uploaded file is corrupted or not a real PDF (often caused by saving a web page). Ask the submitter to re-upload a proper PDF from Word or a PDF exporter."
                            : "Document file is missing on the server. Ask the submitter to re-upload the agenda PDF."}
                        </span>
                      )
                    ) : (
                      <span style={{ fontSize: "0.82rem", color: "#ef4444" }}>
                        No PDF document attached
                      </span>
                    )}

                    {/* Supporting Documents */}
                    {selectedAgenda.supportingFiles &&
                      selectedAgenda.supportingFiles.length > 0 && (
                        <div style={{ marginTop: "16px" }}>
                          <span
                            style={{
                              display: "block",
                              fontSize: "0.74rem",
                              color: "var(--text-muted)",
                              fontWeight: 600,
                              marginBottom: "8px",
                            }}
                          >
                            Supporting Attachments:
                          </span>
                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              flexWrap: "wrap",
                            }}
                          >
                            {selectedAgenda.supportingFiles.map((file, idx) => {
                              const filePath = typeof file === "string" ? file : file?.path;
                              const available =
                                typeof file === "object" && file !== null && "available" in file
                                  ? file.available
                                  : selectedAgenda.supportingFilesAvailable?.[idx]?.available !== false;

                              if (!filePath) return null;

                              return available ? (
                                <a
                                  key={idx}
                                  href={resolveUploadUrl(filePath)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="vp-btn vp-btn-secondary"
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    width: "auto",
                                    textDecoration: "none",
                                    padding: "6px 12px",
                                    fontSize: "0.78rem",
                                  }}
                                >
                                  <FileText size={12} /> Attachment #{idx + 1}
                                </a>
                              ) : (
                                <span
                                  key={idx}
                                  style={{ fontSize: "0.78rem", color: "#ef4444" }}
                                >
                                  Attachment #{idx + 1} (missing)
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </div>

                  {/* Decision inputs section */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                    }}
                  >
                    <div className="vp-form-group">
                      <label>VP Review Remarks / Feedback</label>
                      <textarea
                        className="vp-input"
                        rows={3}
                        value={reviewVpRemarks}
                        onChange={(e) => setReviewVpRemarks(e.target.value)}
                        placeholder="Add remarks (e.g. accepted into standard items list...)"
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    <div className="vp-form-row">
                      <div className="vp-form-group">
                        <label>Item Number (Optional, for Accept)</label>
                        <input
                          type="number"
                          className="vp-input"
                          min="1"
                          step="1"
                          value={reviewItemNumber}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "") {
                              setReviewItemNumber("");
                              return;
                            }
                            const num = Number(val);
                            if (!Number.isNaN(num) && num >= 1) {
                              setReviewItemNumber(val);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (["-", "+", "e", "E", "."].includes(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          placeholder="e.g. 1"
                        />
                      </div>

                      <div className="vp-form-group">
                        <label>Merge Into Target Agenda (For Merge)</label>
                        <select
                          className="vp-select"
                          value={reviewMergedInto}
                          onChange={(e) => setReviewMergedInto(e.target.value)}
                        >
                          <option value="">-- Select Target Agenda --</option>
                          {agendas
                            .filter((a) => a._id !== selectedAgenda._id)
                            .map((a) => (
                              <option key={a._id} value={a._id}>
                                {a.agendaId || "No ID"} - {a.title} (
                                {a.submittedBy?.name || "Senator"})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="vp-modal-footer"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <button
                    className="vp-btn vp-btn-secondary"
                    onClick={() => {
                      setIsReviewModalOpen(false);
                      setSelectedAgenda(null);
                    }}
                    disabled={reviewFormLoading}
                    style={{ width: "auto" }}
                  >
                    Cancel
                  </button>

                  <div style={{ display: "flex", gap: "8px" }}>
                    {/* MERGE BUTTON */}
                    <button
                      className="vp-btn"
                      onClick={() => handleReviewAgenda("merge")}
                      disabled={reviewFormLoading}
                      style={{
                        width: "auto",
                        backgroundColor: "#d97706",
                        color: "var(--white)",
                        padding: "10px 18px",
                        border: "none",
                        borderRadius: "var(--radius-md)",
                        fontWeight: 600,
                        fontSize: "0.84rem",
                        cursor: "pointer",
                      }}
                    >
                      Merge Agenda
                    </button>

                    {/* REJECT BUTTON */}
                    <button
                      className="vp-btn"
                      onClick={() => handleReviewAgenda("reject")}
                      disabled={reviewFormLoading}
                      style={{
                        width: "auto",
                        backgroundColor: "#dc2626",
                        color: "var(--white)",
                        padding: "10px 18px",
                        border: "none",
                        borderRadius: "var(--radius-md)",
                        fontWeight: 600,
                        fontSize: "0.84rem",
                        cursor: "pointer",
                      }}
                    >
                      Reject Agenda
                    </button>

                    {/* ACCEPT BUTTON */}
                    <button
                      className="vp-btn vp-btn-primary"
                      onClick={() => handleReviewAgenda("accept")}
                      disabled={reviewFormLoading}
                      style={{ width: "auto", padding: "10px 22px" }}
                    >
                      {reviewFormLoading ? "Processing..." : "Accept Agenda"}
                    </button>

                    {/* FINALISE BUTTON — accepted agendas only */}
                    {selectedAgenda.status === "accepted" && (
                      <button
                        className="vp-btn"
                        onClick={() => handleReviewAgenda("finalise")}
                        disabled={reviewFormLoading}
                        style={{
                          width: "auto",
                          backgroundColor: "#1d4ed8",
                          color: "var(--white)",
                          padding: "10px 18px",
                          border: "none",
                          borderRadius: "var(--radius-md)",
                          fontWeight: 600,
                          fontSize: "0.84rem",
                          cursor: "pointer",
                        }}
                      >
                        {reviewFormLoading ? "Processing..." : "Finalise Agenda"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION F: EDIT MEETING SCHEDULE & EXTEND DEADLINE MODAL
              ========================================== */}
          {isEditMeetingModalOpen && editingMeeting && (
            <div className="vp-modal-overlay">
              <div className="vp-modal-content" style={{ maxWidth: "520px" }}>
                <div className="vp-modal-header">
                  <div>
                    <h3 style={{ margin: 0 }}>Extend Submission Deadline</h3>
                    <span
                      style={{
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      #{editingMeeting.meetingNumber} - {editingMeeting.title} (
                      {editingMeeting.status} meeting)
                    </span>
                  </div>
                  <button
                    className="vp-modal-close-btn"
                    onClick={() => {
                      setIsEditMeetingModalOpen(false);
                      setEditingMeeting(null);
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleUpdateMeeting}>
                  <div className="vp-modal-body">
                    {editFormError && (
                      <div
                        className="vp-loading-state"
                        style={{
                          color: "#ef4444",
                          padding: "0 0 16px 0",
                          alignItems: "flex-start",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.8rem",
                            fontWeight: 600,
                          }}
                        >
                          Error: {editFormError}
                        </p>
                      </div>
                    )}

                    <div className="vp-form-group">
                      <label>Meeting Type *</label>
                      <select
                        className="vp-select"
                        value={editMeetingType}
                        onChange={(e) => setEditMeetingType(e.target.value)}
                        disabled={!['draft', 'open'].includes(editingMeeting.status)}
                      >
                        {meetingTypeSelectOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label} — {opt.description}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="vp-form-group" style={{ marginTop: '12px' }}>
                      <label>Extend Agenda Submission Deadline *</label>
                      <input
                        type="datetime-local"
                        className="vp-input"
                        value={editSubDeadline}
                        onChange={(e) => setEditSubDeadline(e.target.value)}
                        required
                      />
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.7rem",
                          color: "var(--text-muted)",
                          marginTop: "4px",
                        }}
                      >
                        Ensure this date is in the future. Submission closes
                        automatically at this exact time.
                      </span>
                    </div>

                    <div className="vp-form-row" style={{ marginTop: "12px" }}>
                      <div className="vp-form-group">
                        <label>Meeting Date</label>
                        <input
                          type="date"
                          className="vp-input"
                          value={editMeetingDate}
                          onChange={(e) => setEditMeetingDate(e.target.value)}
                        />
                      </div>
                      <div className="vp-form-group">
                        <label>Meeting Time</label>
                        <input
                          type="text"
                          className="vp-input"
                          value={editMeetingTime}
                          onChange={(e) => setEditMeetingTime(e.target.value)}
                          placeholder="e.g. 05:00 PM"
                        />
                      </div>
                    </div>

                    <div
                      className="vp-form-group"
                      style={{ marginTop: "12px" }}
                    >
                      <label>Meeting Venue / Location</label>
                      <input
                        type="text"
                        className="vp-input"
                        value={editVenue}
                        onChange={(e) => setEditVenue(e.target.value)}
                        placeholder="Students' Activity Centre (SAC)"
                      />
                    </div>
                  </div>

                  <div className="vp-modal-footer">
                    <button
                      type="button"
                      className="vp-btn vp-btn-secondary"
                      onClick={() => {
                        setIsEditMeetingModalOpen(false);
                        setEditingMeeting(null);
                      }}
                      disabled={editFormLoading}
                      style={{ width: "auto" }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="vp-btn vp-btn-primary"
                      disabled={editFormLoading}
                      style={{ width: "auto", padding: "10px 24px" }}
                    >
                      {editFormLoading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION G: VP-ONLY MEETING ANNOUNCEMENTS SYSTEM BROADCAST MODAL
              ========================================== */}
          {isBroadcastModalOpen && (
            <div className="vp-modal-overlay">
              <div className="vp-modal-content" style={{ maxWidth: "560px" }}>
                <div className="vp-modal-header">
                  <div>
                    <h3 style={{ margin: 0 }}>
                      System Notifications Broadcaster
                    </h3>
                    <span
                      style={{
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      VP Role Privilege - Disseminate meeting event logs
                      directly to portal users
                    </span>
                  </div>
                  <button
                    className="vp-modal-close-btn"
                    onClick={() => {
                      setIsBroadcastModalOpen(false);
                      setBroadcastError(null);
                      setBroadcastSuccess(false);
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleBroadcastAnnouncement}>
                  <div
                    className="vp-modal-body"
                    style={{ maxHeight: "70vh", overflowY: "auto" }}
                  >
                    {broadcastError && (
                      <div
                        className="vp-loading-state"
                        style={{
                          color: "#ef4444",
                          padding: "0 0 16px 0",
                          alignItems: "flex-start",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.8rem",
                            fontWeight: 600,
                          }}
                        >
                          Error: {broadcastError}
                        </p>
                      </div>
                    )}

                    {broadcastSuccess && (
                      <div
                        className="vp-loading-state"
                        style={{
                          color: "#10b981",
                          padding: "0 0 16px 0",
                          alignItems: "flex-start",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.82rem",
                            fontWeight: 600,
                          }}
                        >
                          ✓ Notifications dispatched to backend queue
                          successfully!
                        </p>
                      </div>
                    )}

                    {/* Meeting selection */}
                    <div className="vp-form-group">
                      <label>Target Senate Meeting *</label>
                      <select
                        className="vp-select"
                        value={broadcastMeetingId}
                        onChange={(e) => setBroadcastMeetingId(e.target.value)}
                        required
                      >
                        <option value="">-- Choose Meeting --</option>
                        {meetings.map((m) => (
                          <option key={m._id} value={m._id}>
                            Meeting #{m.meetingNumber} - {m.title} ({m.status})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Target Audience selection */}
                    <div
                      className="vp-form-group"
                      style={{ marginTop: "12px" }}
                    >
                      <label>Target Audience *</label>
                      <select
                        className="vp-select"
                        value={broadcastTarget}
                        onChange={(e) => setBroadcastTarget(e.target.value)}
                      >
                        <option value="all">
                          Send to All Users (All Roles)
                        </option>
                        <option value="roles">Filter by Custom Roles</option>
                      </select>
                    </div>

                    {/* Custom roles checkboxes (if roles is active) */}
                    {broadcastTarget === "roles" && (
                      <div
                        className="vp-form-group"
                        style={{
                          marginTop: "12px",
                          backgroundColor: "#f8fafc",
                          padding: "12px",
                          borderRadius: "6px",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <label
                          style={{
                            display: "block",
                            fontSize: "0.74rem",
                            textTransform: "uppercase",
                            color: "var(--text-muted)",
                            marginBottom: "8px",
                          }}
                        >
                          Select Target Roles *
                        </label>
                        <div style={{ display: "flex", gap: "16px" }}>
                          <label
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "0.8rem",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={broadcastRoles.includes("senator")}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setBroadcastRoles([
                                    ...broadcastRoles,
                                    "senator",
                                  ]);
                                } else {
                                  setBroadcastRoles(
                                    broadcastRoles.filter(
                                      (r) => r !== "senator",
                                    ),
                                  );
                                }
                              }}
                            />
                            Senators
                          </label>
                          <label
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "0.8rem",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={broadcastRoles.includes("gs")}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setBroadcastRoles([...broadcastRoles, "gs"]);
                                } else {
                                  setBroadcastRoles(
                                    broadcastRoles.filter((r) => r !== "gs"),
                                  );
                                }
                              }}
                            />
                            General Secretaries
                          </label>
                          <label
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "0.8rem",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={broadcastRoles.includes("campus_janta")}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setBroadcastRoles([
                                    ...broadcastRoles,
                                    "campus_janta",
                                  ]);
                                } else {
                                  setBroadcastRoles(
                                    broadcastRoles.filter(
                                      (r) => r !== "campus_janta",
                                    ),
                                  );
                                }
                              }}
                            />
                            Campus Janta (Students)
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Optional VP Custom Note */}
                    <div
                      className="vp-form-group"
                      style={{ marginTop: "12px" }}
                    >
                      <label>Additional VP Custom Note (Optional)</label>
                      <textarea
                        className="vp-input"
                        rows={3}
                        value={broadcastCustomText}
                        onChange={(e) => setBroadcastCustomText(e.target.value)}
                        placeholder="Append a custom message (e.g. Please note that the deadline extension is final...)"
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    

                    {/* Event types selection */}
                    <div
                      className="vp-form-group"
                      style={{
                        marginTop: "16px",
                        backgroundColor: "#f0fdf4",
                        padding: "12px",
                        borderRadius: "6px",
                        border: "1px solid #dcfce7",
                      }}
                    >
                      <label
                        style={{
                          display: "block",
                          fontSize: "0.74rem",
                          textTransform: "uppercase",
                          color: "#15803d",
                          marginBottom: "8px",
                          fontWeight: 700,
                        }}
                      >
                        Select Event Types to Broadcast *
                      </label>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "10px",
                        }}
                      >
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={broadcastEventTypes.includes(
                              "submission_open",
                            )}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setBroadcastEventTypes([
                                  ...broadcastEventTypes,
                                  "submission_open",
                                ]);
                              } else {
                                setBroadcastEventTypes(
                                  broadcastEventTypes.filter(
                                    (t) => t !== "submission_open",
                                  ),
                                );
                              }
                            }}
                          />
                          Agenda Submissions Open
                        </label>
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={broadcastEventTypes.includes(
                              "submission_closed",
                            )}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setBroadcastEventTypes([
                                  ...broadcastEventTypes,
                                  "submission_closed",
                                ]);
                              } else {
                                setBroadcastEventTypes(
                                  broadcastEventTypes.filter(
                                    (t) => t !== "submission_closed",
                                  ),
                                );
                              }
                            }}
                          />
                          Agenda Submissions Closed
                        </label>
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={broadcastEventTypes.includes("deadline")}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setBroadcastEventTypes([
                                  ...broadcastEventTypes,
                                  "deadline",
                                ]);
                              } else {
                                setBroadcastEventTypes(
                                  broadcastEventTypes.filter(
                                    (t) => t !== "deadline",
                                  ),
                                );
                              }
                            }}
                          />
                          Submission Deadline Reminder
                        </label>
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={broadcastEventTypes.includes("meeting")}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setBroadcastEventTypes([
                                  ...broadcastEventTypes,
                                  "meeting",
                                ]);
                              } else {
                                setBroadcastEventTypes(
                                  broadcastEventTypes.filter(
                                    (t) => t !== "meeting",
                                  ),
                                );
                              }
                            }}
                          />
                          Senate Meeting Scheduled
                        </label>
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            gridColumn: "span 2",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={broadcastEventTypes.includes("minutes")}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setBroadcastEventTypes([
                                  ...broadcastEventTypes,
                                  "minutes",
                                ]);
                              } else {
                                setBroadcastEventTypes(
                                  broadcastEventTypes.filter(
                                    (t) => t !== "minutes",
                                  ),
                                );
                              }
                            }}
                          />
                          Meeting Minutes / MoM Published
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="vp-modal-footer">
                    <button
                      type="button"
                      className="vp-btn vp-btn-secondary"
                      onClick={() => {
                        setIsBroadcastModalOpen(false);
                        setBroadcastError(null);
                        setBroadcastSuccess(false);
                      }}
                      disabled={broadcastLoading}
                      style={{ width: "auto" }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="vp-btn vp-btn-primary"
                      disabled={broadcastLoading || broadcastSuccess}
                      style={{ width: "auto", padding: "10px 24px" }}
                    >
                      {broadcastLoading
                        ? "Queuing alerts..."
                        : broadcastSuccess
                          ? "Sent!"
                          : "Broadcast Notifications"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {/* ==========================================
              SECTION H: EDIT NOTIFICATION DETAIL MODAL
              ========================================== */}
          {isEditNotifModalOpen && editingNotif && (
            <div className="vp-modal-overlay">
              <div className="vp-modal-content" style={{ maxWidth: "480px" }}>
                <div className="vp-modal-header">
                  <div>
                    <h3 style={{ margin: 0 }}>Edit Notification Details</h3>
                    <span
                      style={{
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Notification ID: {editingNotif._id} | Target:{" "}
                      {editingNotif.recipient?.name || "User"}
                    </span>
                  </div>
                  <button
                    className="vp-modal-close-btn"
                    onClick={() => {
                      setIsEditNotifModalOpen(false);
                      setEditingNotif(null);
                      setEditNotifError(null);
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSaveEditNotif}>
                  <div className="vp-modal-body">
                    {editNotifError && (
                      <div
                        className="vp-loading-state"
                        style={{
                          color: "#ef4444",
                          padding: "0 0 16px 0",
                          alignItems: "flex-start",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.8rem",
                            fontWeight: 600,
                          }}
                        >
                          Error: {editNotifError}
                        </p>
                      </div>
                    )}

                    <div className="vp-form-group">
                      <label>Notification Title *</label>
                      <input
                        type="text"
                        className="vp-input"
                        value={editNotifTitle}
                        onChange={(e) => setEditNotifTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div
                      className="vp-form-group"
                      style={{ marginTop: "12px" }}
                    >
                      <label>Notification Message *</label>
                      <textarea
                        className="vp-input"
                        rows={4}
                        value={editNotifMessage}
                        onChange={(e) => setEditNotifMessage(e.target.value)}
                        required
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    <div
                      className="vp-form-group"
                      style={{ marginTop: "12px" }}
                    >
                      <label>Alert Category Type *</label>
                      <select
                        className="vp-select"
                        value={editNotifType}
                        onChange={(e) => setEditNotifType(e.target.value)}
                      >
                        <option value="MEETING_ANNOUNCEMENT">
                          MEETING ANNOUNCEMENT
                        </option>
                        <option value="DEADLINE_REMINDER">
                          DEADLINE REMINDER
                        </option>
                        <option value="AGENDA_STATUS">AGENDA STATUS</option>
                        <option value="CAMPUS_ISSUE_RESPONSE">
                          CAMPUS ISSUE RESPONSE
                        </option>
                        <option value="GENERAL">GENERAL</option>
                      </select>
                    </div>
                  </div>

                  <div className="vp-modal-footer">
                    <button
                      type="button"
                      className="vp-btn vp-btn-secondary"
                      onClick={() => {
                        setIsEditNotifModalOpen(false);
                        setEditingNotif(null);
                        setEditNotifError(null);
                      }}
                      disabled={editNotifLoading}
                      style={{ width: "auto" }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="vp-btn vp-btn-primary"
                      disabled={editNotifLoading}
                      style={{ width: "auto", padding: "10px 24px" }}
                    >
                      {editNotifLoading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        <div className="vp-site-footer">
          <Footer />
        </div>
      </main>
    </div>
  );
};

export default VP_Dashboard;
