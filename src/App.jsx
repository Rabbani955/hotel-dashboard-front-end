import React, { useState, useEffect } from "react";
import logo from "./assets/logo.png";
import {
  Hotel,
  LogIn,
  LogOut,
  Search,
  LayoutGrid,
  Phone,
  User,
  DoorOpen,
  CheckCircle2,
  XCircle,
  Bell,
} from "lucide-react";

const App = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [roomData, setRoomData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const safeData = Array.isArray(roomData) ? roomData : [];
  const [loadingBtn, setLoadingBtn] = useState(false);

  // Form States
  const [cinData, setCinData] = useState({
    room: "",
    name: "",
    phone: "",
    guests: "",
    type: "Walk-in",
    amount: 0,
  });
  const [coutData, setCoutData] = useState({ room: "", name: "", phone: "" });
  const [searchData, setSearchData] = useState({
    room: "",
    name: "",
    phone: "",
  });

  const rooms = [
    101, 102, 103, 104, 105, 201, 202, 203, 204, 205, 301, 302, 303, 304, 305,
    401, 402, 403, 404, 405, 501, 502, 503, 504, 505,
  ];

  const addNotification = (message, type = "success") => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/guests`);
      const data = await response.json();
      setRoomData(data);
    } catch (error) {
      console.error("API Error:", error);
      // Mock data for preview purposes if API is down
      setRoomData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleCheckIn = async () => {
    if (!cinData.name || !cinData.phone || !cinData.room) {
      return addNotification("All fields required", "error");
    }

    if (!/^\d{10}$/.test(cinData.phone)) {
      return addNotification("Enter valid 10-digit phone", "error");
    }

    try {
      setLoadingBtn(true); // ✅ ADD HERE

      const res = await fetch(`${import.meta.env.VITE_API_URL}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cinData.name,
          phone: cinData.phone,
          roomNumber: cinData.room,
          guests: cinData.guests,
          bookingType: cinData.type,
          amount: Number(cinData.amount),
        }),
      });

      const msg = await res.text();

      if (!res.ok) {
        return addNotification(msg, "error");
      }

      addNotification(msg, "success");
      fetchRooms();

      setCinData({
        room: "",
        name: "",
        phone: "",
        guests: "",
        type: "Walk-in",
        amount: "",
      });

      setActiveTab("all");
    } catch (e) {
      addNotification("Connection error", "error");
    } finally {
      setLoadingBtn(false); // ✅ ADD HERE
    }

    //console.log("CHECK-IN DATA:", cinData);
  };

  const findGuest = async (roomNumber, target = "checkout") => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/guests/room/${roomNumber}`,
      );
      const d = await res.json();
      if (d && d.name && d.roomNumber) {
        if (target === "checkout")
          setCoutData({
            ...coutData,
            name: d.name,
            phone: d.phone,
            room: roomNumber,
          });
        else
          setSearchData({
            ...searchData,
            name: d.name,
            phone: d.phone,
            room: roomNumber,
          });
      } else {
        addNotification("No guest found in this room", "error");
      }
    } catch (e) {
      addNotification("Error searching guest", "error");
    }
  };

  const handleCheckOut = async () => {
    try {
      setLoadingBtn(true); // ✅ ADD

      const res = await fetch(`${import.meta.env.VITE_API_URL}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: coutData.name,
          phone: coutData.phone,
          roomNumber: coutData.room,
        }),
      });

      const msg = await res.text();

      if (!res.ok) {
        return addNotification(msg, "error");
      }

      addNotification(msg, "success");
      fetchRooms();

      setCoutData({ room: "", name: "", phone: "" });
      setActiveTab("all");
    } catch (e) {
      addNotification("Error checking out", "error");
    } finally {
      setLoadingBtn(false); // ✅ ADD
    }
  };

  const handleRoomClick = (roomNo) => {
    const guest = guestMap.get(roomNo);

    if (guest) {
      setActiveTab("checkout");
      setCoutData({
        room: roomNo,
        name: guest[0] || "",
        phone: guest[1] || "",
      });
    } else {
      setActiveTab("checkin");
      setCinData({ ...cinData, room: roomNo });
    }
  };
  // ✅ FAST LOOKUP
  const guestMap = new Map(
    safeData
      .filter((row) => row[7]?.trim().toLowerCase() === "checked-in")
      .map((row) => [parseInt(row[2]), row]),
  );

  // ✅ FILTER ROOMS
  const filteredRooms = rooms.filter((roomNo) => {
    const occupied = guestMap.has(roomNo);

    if (activeTab === "occupied") return occupied;
    if (activeTab === "vacant") return !occupied;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 text-slate-800 font-sans pb-12">
      {/* Notifications */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
              n.type === "error"
                ? "bg-red-50 border-red-100 text-red-700"
                : "bg-emerald-50 border-emerald-100 text-emerald-700"
            }`}
          >
            {n.type === "error" ? (
              <XCircle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            <span className="font-medium">{n.message}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Marella Royal Inn"
              className="h-16 w-16 object-contain rounded-xl bg-white p-1 shadow"
            />

            <div>
              <h1 className="text-xl font-bold tracking-tight text-mango ">
                Marella Royal Inn
              </h1>
              <p className="text-xs text-grey font-medium uppercase tracking-widest">
                Premium Hospitality
              </p>
            </div>
          </div>

          <nav className="hidden md:flex bg-slate-100 p-1 rounded-2xl">
            {[
              { id: "all", label: "All Rooms", icon: LayoutGrid },
              { id: "occupied", label: "Occupied", icon: DoorOpen },
              { id: "vacant", label: "Vacant", icon: DoorOpen },
              { id: "checkin", label: "Check In", icon: LogIn },
              { id: "checkout", label: "Check Out", icon: LogOut },
              { id: "search", label: "Search", icon: Search },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 border border-emerald-200">
              <User size={20} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Forms */}
        <div className="lg:col-span-4 space-y-6">
          {activeTab === "checkin" && (
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-mango">
                  <LogIn size={20} />
                </div>
                <h3 className="text-xl font-bold">Check-In Guest</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">
                    Room Number
                  </label>
                  <div className="relative">
                    <DoorOpen
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <input
                      value={cinData.room}
                      onChange={(e) =>
                        setCinData({ ...cinData, room: e.target.value })
                      }
                      placeholder="e.g. 101"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">
                    Guest Name
                  </label>
                  <div className="relative">
                    <User
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <input
                      value={cinData.name}
                      onChange={(e) =>
                        setCinData({ ...cinData, name: e.target.value })
                      }
                      placeholder="Full Name"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <input
                      value={cinData.phone}
                      onChange={(e) =>
                        setCinData({ ...cinData, phone: e.target.value })
                      }
                      placeholder="Enter 10-digit phone"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Number of Guests */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">
                    Number of Guests
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={cinData.guests}
                    onChange={(e) =>
                      setCinData({ ...cinData, guests: e.target.value })
                    }
                    placeholder="e.g. 2"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                {/* Guest Type */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">
                    Guest Type
                  </label>
                  <select
                    value={cinData.type}
                    onChange={(e) =>
                      setCinData({ ...cinData, type: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="Walk-in">Walk-in</option>
                    <option value="Online">Online</option>
                  </select>
                </div>

                {/* Amount */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">
                    Room Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={cinData.amount}
                    onChange={(e) =>
                      setCinData({
                        ...cinData,
                        amount:
                          e.target.value === "" ? 0 : parseInt(e.target.value),
                      })
                    }
                    placeholder="e.g. 1200"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <button
                  onClick={handleCheckIn}
                  disabled={loadingBtn} // ✅ ADD THIS
                  className="w-full bg-mango hover:bg-emerald-700 text-white font-bold py-4 rounded-xl mt-4 shadow-lg shadow-emerald-200 transition-all active:scale-95"
                >
                  {loadingBtn ? "Processing..." : "Confirm Check-In"}{" "}
                  {/* ✅ CHANGE TEXT */}
                </button>
              </div>
            </div>
          )}

          {activeTab === "checkout" && (
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                  <LogOut size={20} />
                </div>
                <h3 className="text-xl font-bold">Check-Out Guest</h3>
              </div>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    value={coutData.room}
                    onChange={(e) =>
                      setCoutData({ ...coutData, room: e.target.value })
                    }
                    placeholder="Room"
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                  <button
                    onClick={() => findGuest(coutData.room)}
                    className="bg-slate-800 text-white px-4 rounded-xl hover:bg-black transition-all"
                  >
                    <Search size={20} />
                  </button>
                </div>
                <input
                  value={coutData.name}
                  readOnly
                  placeholder="Guest Name (Auto)"
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 italic"
                />
                <input
                  value={coutData.phone}
                  readOnly
                  placeholder="Phone (Auto)"
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 italic"
                />
                <button
                  onClick={handleCheckOut}
                  disabled={loadingBtn}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 rounded-xl mt-4 shadow-lg shadow-amber-100 transition-all active:scale-95"
                >
                  {loadingBtn ? "Processing..." : "Finalize Checkout"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "search" && (
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Search size={20} />
                </div>
                <h3 className="text-xl font-bold">Guest Directory</h3>
              </div>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    value={searchData.room}
                    onChange={(e) =>
                      setSearchData({ ...searchData, room: e.target.value })
                    }
                    placeholder="Search Room..."
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <button
                    onClick={() => findGuest(searchData.room, "search")}
                    className="bg-blue-600 text-white px-4 rounded-xl hover:bg-blue-700"
                  >
                    Find
                  </button>
                </div>
                {searchData.name && (
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Name</span>{" "}
                      <span className="font-bold text-blue-900">
                        {searchData.name}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Phone</span>{" "}
                      <span className="font-bold text-blue-900">
                        {searchData.phone}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Stats Card */}
          <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full -translate-y-12 translate-x-12 blur-3xl"></div>
            <h4 className="text-emerald-400 font-bold uppercase tracking-widest text-[10px] mb-2">
              Inn Status
            </h4>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-4xl font-black">
                  {
                    new Set(
                      roomData
                        .filter(
                          (r) => r[7]?.trim().toLowerCase() === "checked-in",
                        )
                        .map((r) => Number(r[2]))
                        .filter((room) => room > 0),
                    ).size
                  }
                </p>
                <p className="text-slate-400 text-sm">Active Guests</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">
                  {rooms.length -
                    new Set(
                      roomData
                        .filter(
                          (r) => r[7]?.trim().toLowerCase() === "checked-in",
                        )
                        .map((r) => Number(r[2]))
                        .filter((room) => room > 0),
                    ).size}
                </p>
                <p className="text-slate-400 text-sm">Vacant Rooms</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow border">
            <h4 className="text-sm font-bold mb-4">Revenue Overview</h4>

            <div className="flex justify-between text-sm">
              <span>Occupied Rooms</span>
              <span className="font-bold">
                {
                  new Set(
                    roomData
                      .filter(
                        (r) => r[7]?.trim().toLowerCase() === "checked-in",
                      )
                      .map((r) => Number(r[2]))
                      .filter((room) => room > 0),
                  ).size
                }
              </span>
            </div>

            <div className="flex justify-between text-sm mt-2">
              <span>Estimated Revenue</span>
              <span className="font-bold text-mango">
                ₹
                {roomData
                  .filter((r) => r[7]?.trim().toLowerCase() === "checked-in")
                  .reduce((sum, r) => sum + Number(r[8] || 0), 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Room Grid */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold flex items-center gap-2 text-slate-900">
              <DoorOpen className="text-emerald-600" /> Room Inventory
            </h3>
            <div className="flex gap-4 text-xs font-bold uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>{" "}
                Vacant
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>{" "}
                Occupied
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {[...Array(25)].map((_, i) => (
                <div
                  key={i}
                  className="h-28 bg-slate-200 animate-pulse rounded-2xl"
                ></div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {filteredRooms.map((roomNo) => {
                  const occupied = guestMap.has(roomNo);
                  const guest = guestMap.get(roomNo) || [];

                  return (
                    <button
                      key={roomNo}
                      onClick={() => handleRoomClick(roomNo)}
                      className={`group relative h-28 flex flex-col items-center justify-center rounded-2xl border transition-all duration-300 ${
                        occupied
                          ? "bg-gradient-to-br from-rose-50 to-rose-100 border-rose-100 text-rose-700 hover:shadow-lg hover:shadow-rose-100 hover:-translate-y-1"
                          : "bg-white border-slate-100 text-slate-700 hover:shadow-lg hover:shadow-emerald-50 hover:-translate-y-1 hover:border-emerald-200"
                      }`}
                    >
                      <span className="text-xs font-semibold opacity-50 absolute top-3 left-4 tracking-wide">
                        {roomNo}
                      </span>

                      <DoorOpen
                        className={`mb-1 transition-transform group-hover:scale-110 ${
                          occupied ? "text-rose-400" : "text-emerald-400"
                        }`}
                        size={24}
                      />

                      {occupied ? (
                        <>
                          <span className="text-xs font-bold uppercase mt-1">
                            {guest[0]?.split(" ")[0] || "Guest"}
                          </span>

                          <span className="text-[11px] font-bold text-emerald-700">
                            ₹{guest[8] || 0}
                          </span>

                          <span className="text-[10px] text-slate-500">
                            👥 {guest[4] || 1} Guests
                          </span>

                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full mt-1 font-semibold ${
                              guest[5] === "Online"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {guest[5] || "Walk-in"}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 mt-1">
                          Available
                        </span>
                      )}

                      {occupied && (
                        <div className="absolute top-[-110px] left-1/2 -translate-x-1/2 hidden group-hover:block bg-white shadow-xl border rounded-xl p-3 text-xs z-50 w-44">
                          <p>
                            <b>Name:</b> {guest[0] || "-"}
                          </p>
                          <p>
                            <b>Phone:</b> {guest[1] || "-"}
                          </p>
                          <p>
                            <b>Guests:</b> {guest[4] || 1}
                          </p>
                          <p>
                            <b>Type:</b> {guest[5] || "Walk-in"}
                          </p>
                          <p>
                            <b>Amount:</b> ₹{guest[8] || 0}
                          </p>
                        </div>
                      )}

                      <div
                        className={`absolute bottom-3 w-1.5 h-1.5 rounded-full ${
                          occupied
                            ? "bg-rose-500 animate-pulse"
                            : "bg-emerald-500"
                        }`}
                      ></div>
                    </button>
                  );
                })}
              </div>

              {filteredRooms.length === 0 && (
                <p className="text-center text-slate-400 mt-10">
                  No rooms found
                </p>
              )}
            </>
          )}
        </div>
      </main>

      {/* Mobile Footer Navigation */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 bg-slate-900 rounded-2xl p-4 flex justify-around items-center shadow-2xl text-white">
        <button
          onClick={() => setActiveTab("all")}
          className={activeTab === "all" ? "text-emerald-400" : ""}
        >
          <LayoutGrid size={24} />
        </button>
        <button
          onClick={() => setActiveTab("checkin")}
          className={activeTab === "checkin" ? "text-emerald-400" : ""}
        >
          <LogIn size={24} />
        </button>
        <button
          onClick={() => setActiveTab("checkout")}
          className={activeTab === "checkout" ? "text-emerald-400" : ""}
        >
          <LogOut size={24} />
        </button>
        <button
          onClick={() => setActiveTab("search")}
          className={activeTab === "search" ? "text-emerald-400" : ""}
        >
          <Search size={24} />
        </button>
      </div>
      <footer className="mt-10 py-4 text-center text-xs text-white border-t bg-mango">
        <p>
          © 2026 All Rights Reserved —{" "}
          <span className="font-semibold text-gray-800">
            RabbaniTech Solution Pvt. Ltd.
          </span>
        </p>
        <p className="mt-1">
          Designed & Developed with ❤️ by{" "}
          <span className="font-semibold text-white">RabbaniTech</span>
        </p>
      </footer>
    </div>
  );
};

export default App;
