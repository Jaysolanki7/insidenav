import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Layers,
  Plus,
  Edit2,
  Trash2,
  QrCode,
  ArrowLeft,
  Search,
  Check,
  X,
  Sparkles,
  Shield,
  Cross,
  AlertTriangle,
  DoorOpen,
  MapPin,
  Compass,
  Briefcase,
  Sliders,
  Lock,
  LogOut,
  Save,
  CheckCircle2,
  Flame,
  Activity,
  Maximize2
} from 'lucide-react';
import {
  adminLogin,
  adminGetBuildings,
  adminCreateBuilding,
  adminUpdateBuilding,
  adminDeleteBuilding,
  adminGetFloors,
  adminCreateFloor,
  adminUpdateFloor,
  adminDeleteFloor,
  adminGetRooms,
  adminCreateRoom,
  adminUpdateRoom,
  adminDeleteRoom,
  adminGetDepartments,
  adminCreateDepartment,
  adminUpdateDepartment,
  adminDeleteDepartment,
  adminGetFacilities,
  adminGetEmergencyLocations,
  adminGetNodes,
  adminCreateNode,
  adminUpdateNode,
  adminDeleteNode,
  adminGetEdges,
  adminCreateEdge,
  adminUpdateEdge,
  adminDeleteEdge,
} from '../api/client';
import QRCodeModal from '../components/Admin/QRCodeModal';

export default function AdminPage() {
  const navigate = useNavigate();

  // AUTHENTICATION STATE
  const [authToken, setAuthToken] = useState(() => sessionStorage.getItem('adminToken') || '');
  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [authError, setAuthError] = useState('');

  // DASHBOARD TABS
  // 'buildings' | 'floors' | 'rooms' | 'departments' | 'facilities' | 'emergency' | 'navigation' | 'map_editor'
  const [activeTab, setActiveTab] = useState('rooms');

  // DATA STATES
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [emergencyLocs, setEmergencyLocs] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [notification, setNotification] = useState(null); // { type: 'success'|'error', text: '' }

  // MODAL STATES
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [isAddBuildingOpen, setIsAddBuildingOpen] = useState(false);
  const [isAddFloorOpen, setIsAddFloorOpen] = useState(false);
  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);
  const [isAddNodeOpen, setIsAddNodeOpen] = useState(false);
  const [isAddEdgeOpen, setIsAddEdgeOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type: 'room'|'building'|..., id, name }

  // EDITING OBJECT REFS
  const [editingItem, setEditingItem] = useState(null);

  // FORM STATES
  const [roomForm, setRoomForm] = useState({
    name: '',
    room_number: '',
    floor: 0,
    category: 'office',
    department: 'Computer Science',
    description: '',
    x: 500,
    y: 500,
    building_id: '11111111-1111-1111-1111-111111111111'
  });

  const [buildingForm, setBuildingForm] = useState({
    name: '',
    code: '',
    description: '',
    total_floors: 1,
  });

  const [floorForm, setFloorForm] = useState({
    building_id: '11111111-1111-1111-1111-111111111111',
    floor_number: 0,
    floor_name: 'Ground Floor',
  });

  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    description: '',
  });

  const [nodeForm, setNodeForm] = useState({
    name: '',
    node_code: '',
    floor: 0,
    x: 500,
    y: 500,
    node_type: 'waypoint',
    is_accessible: true
  });

  const [edgeForm, setEdgeForm] = useState({
    from_node_id: '',
    to_node_id: '',
    floor: 0,
    distance_meters: 15.0,
    wheelchair_accessible: true
  });

  // MAP EDITOR STATE
  const [selectedEditorFloor, setSelectedEditorFloor] = useState(0);
  const [selectedEditorRoom, setSelectedEditorRoom] = useState(null);

  const showNotify = (text, type = 'success') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // LOAD ALL DATA FROM DATABASE API
  const loadAllData = async () => {
    setLoading(true);
    try {
      const bList = await adminGetBuildings();
      setBuildings(bList);

      const fList = await adminGetFloors();
      setFloors(fList);

      const rList = await adminGetRooms();
      setRooms(rList);

      const dList = await adminGetDepartments();
      setDepartments(dList);

      const facList = await adminGetFacilities();
      setFacilities(facList);

      const emList = await adminGetEmergencyLocations();
      setEmergencyLocs(emList);

      const nList = await adminGetNodes();
      setNodes(nList);

      const eList = await adminGetEdges();
      setEdges(eList);
    } catch (err) {
      console.warn('Admin load data error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      loadAllData();
    }
  }, [authToken]);

  // LOGIN HANDLER
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await adminLogin(loginUsername, loginPassword);
      if (res.success) {
        setAuthToken(res.token);
        sessionStorage.setItem('adminToken', res.token);
        showNotify('Authenticated successfully as Administrator');
      }
    } catch (err) {
      setAuthError(err.message || 'Login failed. Invalid password.');
    }
  };

  const handleLogout = () => {
    setAuthToken('');
    sessionStorage.removeItem('adminToken');
  };

  // ================= SAVE / EDIT HANDLERS =================

  // SAVE ROOM / FACILITY / EMERGENCY LOCATION
  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!roomForm.name || !roomForm.room_number) {
      showNotify('Please enter room name and room number', 'error');
      return;
    }
    try {
      if (editingItem) {
        await adminUpdateRoom(editingItem.id, roomForm);
        showNotify(`Room "${roomForm.name}" updated successfully in database`);
      } else {
        await adminCreateRoom(roomForm);
        showNotify(`Room "${roomForm.name}" created successfully in database`);
      }
      setIsAddRoomOpen(false);
      setEditingItem(null);
      resetRoomForm();
      loadAllData();
    } catch (err) {
      showNotify('Failed to save room: ' + err.message, 'error');
    }
  };

  // SAVE BUILDING
  const handleSaveBuilding = async (e) => {
    e.preventDefault();
    if (!buildingForm.name || !buildingForm.code) {
      showNotify('Please enter building name and code', 'error');
      return;
    }
    try {
      if (editingItem) {
        await adminUpdateBuilding(editingItem.id, buildingForm);
        showNotify(`Building "${buildingForm.name}" updated successfully`);
      } else {
        await adminCreateBuilding(buildingForm);
        showNotify(`Building "${buildingForm.name}" created successfully`);
      }
      setIsAddBuildingOpen(false);
      setEditingItem(null);
      setBuildingForm({ name: '', code: '', description: '', total_floors: 1 });
      loadAllData();
    } catch (err) {
      showNotify('Failed to save building: ' + err.message, 'error');
    }
  };

  // SAVE FLOOR
  const handleSaveFloor = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await adminUpdateFloor(editingItem.id, floorForm);
        showNotify('Floor updated successfully');
      } else {
        await adminCreateFloor(floorForm.building_id, floorForm.floor_number, floorForm.floor_name);
        showNotify('Floor added successfully');
      }
      setIsAddFloorOpen(false);
      setEditingItem(null);
      setFloorForm({ building_id: '11111111-1111-1111-1111-111111111111', floor_number: 0, floor_name: 'Ground Floor' });
      loadAllData();
    } catch (err) {
      showNotify('Failed to save floor: ' + err.message, 'error');
    }
  };

  // SAVE DEPARTMENT
  const handleSaveDept = async (e) => {
    e.preventDefault();
    if (!deptForm.name) {
      showNotify('Please enter department name', 'error');
      return;
    }
    try {
      if (editingItem) {
        await adminUpdateDepartment(editingItem.id, deptForm);
        showNotify(`Department "${deptForm.name}" updated successfully`);
      } else {
        await adminCreateDepartment(deptForm);
        showNotify(`Department "${deptForm.name}" created successfully`);
      }
      setIsAddDeptOpen(false);
      setEditingItem(null);
      setDeptForm({ name: '', code: '', description: '' });
      loadAllData();
    } catch (err) {
      showNotify('Failed to save department: ' + err.message, 'error');
    }
  };

  // SAVE NODE
  const handleSaveNode = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await adminUpdateNode(editingItem.id, nodeForm);
        showNotify(`Node "${nodeForm.name}" updated successfully`);
      } else {
        await adminCreateNode(nodeForm);
        showNotify(`Node "${nodeForm.name}" created successfully`);
      }
      setIsAddNodeOpen(false);
      setEditingItem(null);
      setNodeForm({ name: '', node_code: '', floor: 0, x: 500, y: 500, node_type: 'waypoint', is_accessible: true });
      loadAllData();
    } catch (err) {
      showNotify('Failed to save node: ' + err.message, 'error');
    }
  };

  // SAVE EDGE
  const handleSaveEdge = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await adminUpdateEdge(editingItem.id, edgeForm);
        showNotify('Navigation edge updated successfully');
      } else {
        await adminCreateEdge(edgeForm);
        showNotify('Navigation edge created successfully');
      }
      setIsAddEdgeOpen(false);
      setEditingItem(null);
      setEdgeForm({ from_node_id: '', to_node_id: '', floor: 0, distance_meters: 15.0, wheelchair_accessible: true });
      loadAllData();
    } catch (err) {
      showNotify('Failed to save edge: ' + err.message, 'error');
    }
  };

  // SAVE MAP POSITION FROM INTERACTIVE EDITOR
  const handleSaveMapPosition = async () => {
    if (!selectedEditorRoom) return;
    try {
      await adminUpdateRoom(selectedEditorRoom.id, {
        x: selectedEditorRoom.x,
        y: selectedEditorRoom.y,
        floor: selectedEditorRoom.floor
      });
      showNotify(`Updated map coordinates for "${selectedEditorRoom.name}" (Floor ${selectedEditorRoom.floor}, X: ${selectedEditorRoom.x}, Y: ${selectedEditorRoom.y})`);
      loadAllData();
    } catch (err) {
      showNotify('Failed to update map position: ' + err.message, 'error');
    }
  };

  // ================= DELETE CONFIRM EXECUTION =================
  const executeDelete = async () => {
    if (!deleteConfirm) return;
    const { type, id, name } = deleteConfirm;
    try {
      if (type === 'room') await adminDeleteRoom(id);
      else if (type === 'building') await adminDeleteBuilding(id);
      else if (type === 'floor') await adminDeleteFloor(id);
      else if (type === 'department') await adminDeleteDepartment(id);
      else if (type === 'node') await adminDeleteNode(id);
      else if (type === 'edge') await adminDeleteEdge(id);

      showNotify(`Deleted "${name || 'item'}" from Supabase database`);
      setDeleteConfirm(null);
      loadAllData();
    } catch (err) {
      showNotify(`Failed to delete: ${err.message}`, 'error');
    }
  };

  const resetRoomForm = () => {
    setRoomForm({
      name: '',
      room_number: '',
      floor: 0,
      category: 'office',
      department: 'Computer Science',
      description: '',
      x: 500,
      y: 500,
      building_id: '11111111-1111-1111-1111-111111111111'
    });
  };

  const openEditRoomModal = (room) => {
    setEditingItem(room);
    setRoomForm({
      name: room.name,
      room_number: room.room_number || room.code,
      floor: room.floor,
      category: room.category,
      department: room.department || 'General',
      description: room.description || '',
      x: room.x,
      y: room.y,
      building_id: room.building_id || '11111111-1111-1111-1111-111111111111'
    });
    setIsAddRoomOpen(true);
  };

  // IF NOT AUTHENTICATED: SHOW ADMIN LOGIN SCREEN
  if (!authToken) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Lock className="w-48 h-48 text-indigo-500" />
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-amber-500 to-indigo-600 text-white rounded-2xl shadow-lg">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">Building Manager Portal</h1>
              <p className="text-xs text-amber-400 font-medium">Restricted Access • Building Manager Only</p>
            </div>
          </div>

          <div className="p-3 bg-indigo-950/60 border border-indigo-500/30 rounded-2xl text-indigo-200 text-xs flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>Yeh Portal sirf **Building Manager** ke liye hai. General visitors ke pass access nahi hota. Sign in karke aap building ka data change/update kar sakte hain.</span>
          </div>

          {authError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Manager Username / Email</label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Enter manager username"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Manager Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter manager password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1">Default credentials: admin / admin123 (or manager / manager123)</p>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-amber-950/60"
            >
              <Lock className="w-4 h-4" />
              <span>Authenticate & Access Manager Panel</span>
            </button>
          </form>

          <div className="pt-2 border-t border-slate-800/80 text-center">
            <Link to="/" className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Visitor Mode</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // FILTERED ROOMS LIST
  const filteredRooms = rooms.filter((r) => {
    const q = filterQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.room_number.toLowerCase().includes(q) ||
      (r.department && r.department.toLowerCase().includes(q)) ||
      r.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Toast Notification Banner */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2 border panel-enter-up ${
            notification.type === 'error'
              ? 'bg-rose-950/90 text-rose-200 border-rose-600/50'
              : 'bg-emerald-950/90 text-emerald-200 border-emerald-500/50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* Admin Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-amber-500 to-indigo-600 text-white rounded-2xl shadow-md">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
              <span>InsideNav Building Manager Control Panel</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </h1>
            <p className="text-xs text-slate-400">Live Manager Access • Real-Time Database Management & Map Editing</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition"
            title="Log out from admin panel"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span className="hidden sm:inline">Logout</span>
          </button>

          <Link
            to="/"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Visitor Mode</span>
          </Link>
        </div>
      </header>

      {/* Main Admin Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'rooms', label: `Rooms (${rooms.length})`, icon: DoorOpen },
            { id: 'buildings', label: `Buildings (${buildings.length})`, icon: Building2 },
            { id: 'floors', label: `Floors (${floors.length})`, icon: Layers },
            { id: 'departments', label: `Departments (${departments.length})`, icon: Briefcase },
            { id: 'facilities', label: `Facilities (${facilities.length})`, icon: Compass },
            { id: 'emergency', label: `Emergency (${emergencyLocs.length})`, icon: Flame },
            { id: 'navigation', label: `Nav Graph (${nodes.length} nodes)`, icon: Activity },
            { id: 'map_editor', label: 'Interactive Map Editor', icon: MapPin },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40 ring-1 ring-indigo-400'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-slate-900 text-cyan-300 hover:bg-slate-800 border border-slate-800 transition ml-auto"
          >
            <QrCode className="w-4 h-4 text-cyan-400" />
            <span>Generate QR Code</span>
          </button>
        </div>

        {/* TAB 1: ROOMS & LOCATIONS MANAGEMENT */}
        {activeTab === 'rooms' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search rooms, code, department..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={() => {
                  setEditingItem(null);
                  resetRoomForm();
                  setIsAddRoomOpen(true);
                }}
                className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Room / Location</span>
              </button>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                    <tr>
                      <th className="p-4">Room Number</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Floor</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Department</th>
                      <th className="p-4">Position (X, Y)</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredRooms.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-850/60 transition">
                        <td className="p-4 font-mono font-bold text-indigo-400">{r.room_number}</td>
                        <td className="p-4 font-bold text-white">{r.name}</td>
                        <td className="p-4">
                          <span className="bg-slate-800 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-200">
                            {r.floor === 0 ? 'Ground Floor' : `Floor ${r.floor}`}
                          </span>
                        </td>
                        <td className="p-4 capitalize">
                          <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-lg text-[11px] font-semibold">
                            {r.category.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400">{r.department || 'General'}</td>
                        <td className="p-4 font-mono text-cyan-300">({r.x}, {r.y})</td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => openEditRoomModal(r)}
                            className="p-2 text-indigo-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
                            title="Edit Room"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm({ type: 'room', id: r.id, name: r.name })}
                            className="p-2 text-rose-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
                            title="Delete Room"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BUILDINGS MANAGEMENT */}
        {activeTab === 'buildings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
              <h3 className="font-bold text-white text-sm">Buildings Directory (Supabase)</h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  setBuildingForm({ name: '', code: '', description: '', total_floors: 1 });
                  setIsAddBuildingOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Building</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {buildings.map((b) => (
                <div key={b.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3 shadow-xl relative">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded font-bold">
                        /building/{b.code}
                      </span>
                      <h4 className="text-lg font-bold text-white mt-1">{b.name}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingItem(b);
                          setBuildingForm({ name: b.name, code: b.code, description: b.description || '', total_floors: b.total_floors });
                          setIsAddBuildingOpen(true);
                        }}
                        className="p-2 text-indigo-400 hover:text-white bg-slate-800 rounded-xl"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm({ type: 'building', id: b.id, name: b.name })}
                        className="p-2 text-rose-400 hover:text-white bg-slate-800 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">{b.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: FLOORS MANAGEMENT */}
        {activeTab === 'floors' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
              <h3 className="font-bold text-white text-sm">Building Floors Directory</h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFloorForm({ building_id: '11111111-1111-1111-1111-111111111111', floor_number: floors.length, floor_name: `Floor ${floors.length}` });
                  setIsAddFloorOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Floor</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {floors.map((f) => (
                <div key={f.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-xl font-extrabold">
                      Floor Number: {f.floor_number}
                    </span>
                    <button
                      onClick={() => setDeleteConfirm({ type: 'floor', id: f.id, name: f.floor_name })}
                      className="text-rose-400 p-1 hover:text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-white">{f.floor_name}</h4>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: DEPARTMENTS MANAGEMENT */}
        {activeTab === 'departments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
              <h3 className="font-bold text-white text-sm">Departments Management</h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  setDeptForm({ name: '', code: '', description: '' });
                  setIsAddDeptOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Department</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {departments.map((d) => (
                <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-400 font-bold">{d.code || 'DEPT'}</span>
                    <button
                      onClick={() => setDeleteConfirm({ type: 'department', id: d.id, name: d.name })}
                      className="text-rose-400 p-1 hover:text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-white">{d.name}</h4>
                  <p className="text-xs text-slate-400">{d.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: FACILITIES MANAGEMENT */}
        {activeTab === 'facilities' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
              <h3 className="font-bold text-white text-sm">Facilities Directory (Library, Reception, Labs, Helpdesk)</h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  resetRoomForm();
                  setRoomForm((prev) => ({ ...prev, category: 'facility' }));
                  setIsAddRoomOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Facility</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {facilities.map((fac) => (
                <div key={fac.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-cyan-500/10 text-cyan-300 px-3 py-1 rounded-xl font-bold uppercase">
                      {fac.category}
                    </span>
                    <button
                      onClick={() => openEditRoomModal(fac)}
                      className="text-indigo-400 hover:text-white p-1"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-white">{fac.name} ({fac.room_number})</h4>
                  <p className="text-xs text-slate-400">{fac.description || 'Campus Facility'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: EMERGENCY LOCATIONS */}
        {activeTab === 'emergency' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
              <h3 className="font-bold text-white text-sm">Emergency & Safety Locations (Exits, First Aid, Security)</h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  resetRoomForm();
                  setRoomForm((prev) => ({ ...prev, category: 'emergency' }));
                  setIsAddRoomOpen(true);
                }}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Emergency Point</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {emergencyLocs.map((em) => (
                <div key={em.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 shadow-xl border-l-4 border-l-rose-500">
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-rose-500/20 text-rose-300 px-3 py-1 rounded-xl font-extrabold uppercase">
                      {em.category}
                    </span>
                    <button
                      onClick={() => openEditRoomModal(em)}
                      className="text-indigo-400 hover:text-white p-1"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-white">{em.name}</h4>
                  <p className="text-xs text-slate-400">{em.description || 'Safety point'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: NAVIGATION GRAPH NODES & EDGES */}
        {activeTab === 'navigation' && (
          <div className="space-y-6">
            {/* Nodes Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
                <h3 className="font-bold text-white text-sm">Navigation Waypoint Nodes</h3>
                <button
                  onClick={() => {
                    setEditingItem(null);
                    setNodeForm({ name: '', node_code: '', floor: 0, x: 500, y: 500, node_type: 'waypoint', is_accessible: true });
                    setIsAddNodeOpen(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Node</span>
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                    <tr>
                      <th className="p-3">Node Code</th>
                      <th className="p-3">Name</th>
                      <th className="p-3">Floor</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">X, Y</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {nodes.map((n) => (
                      <tr key={n.id} className="hover:bg-slate-850">
                        <td className="p-3 font-mono text-cyan-400 font-bold">{n.node_code}</td>
                        <td className="p-3 font-bold text-white">{n.name}</td>
                        <td className="p-3">Floor {n.floor}</td>
                        <td className="p-3 capitalize">{n.node_type}</td>
                        <td className="p-3 font-mono">({n.x}, {n.y})</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => setDeleteConfirm({ type: 'node', id: n.id, name: n.name })}
                            className="p-1.5 text-rose-400 hover:text-white"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: INTERACTIVE MAP EDITOR */}
        {activeTab === 'map_editor' && (
          <div className="space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-indigo-400" />
                  <span>Interactive Visual Map Editor</span>
                </h3>
                <p className="text-xs text-slate-400">Select a room and click anywhere on floor plan to move its X, Y coordinates.</p>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-300">Select Floor:</label>
                <select
                  value={selectedEditorFloor}
                  onChange={(e) => setSelectedEditorFloor(parseInt(e.target.value, 10))}
                  className="bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs font-bold"
                >
                  <option value={0}>Ground Floor (0)</option>
                  <option value={1}>First Floor (1)</option>
                  <option value={2}>Second Floor (2)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Room Picker */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3 max-h-[600px] overflow-y-auto">
                <h4 className="font-bold text-xs text-indigo-400 uppercase tracking-wider">Rooms on Floor {selectedEditorFloor}</h4>
                {rooms.filter((r) => r.floor === selectedEditorFloor).map((room) => {
                  const isSelected = selectedEditorRoom?.id === room.id;
                  return (
                    <div
                      key={room.id}
                      onClick={() => setSelectedEditorRoom(room)}
                      className={`p-3 rounded-2xl cursor-pointer transition border ${
                        isSelected
                          ? 'bg-indigo-600/20 border-cyan-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-cyan-300 text-xs">{room.room_number}</span>
                        <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded font-mono">({room.x}, {room.y})</span>
                      </div>
                      <h5 className="font-bold text-xs text-white mt-1">{room.name}</h5>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Interactive Canvas */}
              <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-3xl p-4 flex flex-col items-center justify-center relative min-h-[500px]">
                {selectedEditorRoom ? (
                  <div className="absolute top-4 left-4 z-20 bg-slate-900/90 border border-cyan-500/40 px-4 py-2 rounded-2xl text-xs flex items-center gap-3">
                    <div>
                      <span className="text-slate-400">Selected Room: </span>
                      <span className="font-bold text-white">{selectedEditorRoom.name} ({selectedEditorRoom.room_number})</span>
                    </div>
                    <button
                      onClick={handleSaveMapPosition}
                      className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Position</span>
                    </button>
                  </div>
                ) : (
                  <div className="absolute top-4 left-4 z-20 bg-slate-900/90 border border-slate-800 px-4 py-2 rounded-2xl text-xs text-slate-400">
                    Click a room from left panel to edit position.
                  </div>
                )}

                <svg
                  viewBox="0 0 1000 1000"
                  className="w-full h-full max-w-2xl bg-slate-950 rounded-2xl border border-slate-800/80 cursor-crosshair"
                  onClick={(e) => {
                    if (!selectedEditorRoom) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
                    const clickY = Math.round(((e.clientY - rect.top) / rect.height) * 1000);
                    setSelectedEditorRoom({ ...selectedEditorRoom, x: clickX, y: clickY });
                  }}
                >
                  <rect width="1000" height="1000" fill="#070b14" rx="20" />
                  <rect x="40" y="40" width="920" height="920" fill="none" stroke="#1e293b" strokeWidth="6" rx="20" />

                  {/* Render rooms on floor */}
                  {rooms.filter((r) => r.floor === selectedEditorFloor).map((room) => {
                    const isSelected = selectedEditorRoom?.id === room.id;
                    const posX = isSelected ? selectedEditorRoom.x : room.x;
                    const posY = isSelected ? selectedEditorRoom.y : room.y;
                    return (
                      <g key={room.id} transform={`translate(${posX}, ${posY})`}>
                        <circle r={isSelected ? '14' : '8'} fill={isSelected ? '#38bdf8' : '#6366f1'} stroke="#ffffff" strokeWidth="2" />
                        <text y="-14" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">
                          {room.room_number}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================= MODAL DIALOGS ================= */}

      {/* ADD / EDIT ROOM MODAL */}
      {isAddRoomOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 shadow-2xl space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddRoomOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <DoorOpen className="w-5 h-5 text-indigo-400" />
              <span>{editingItem ? 'Edit Room Details' : 'Add New Room / Location'}</span>
            </h3>

            <form onSubmit={handleSaveRoom} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Room / Facility Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI & Data Science Lab"
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Room Code / Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. LAB-02"
                    value={roomForm.room_number}
                    onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Floor</label>
                  <select
                    value={roomForm.floor}
                    onChange={(e) => setRoomForm({ ...roomForm, floor: parseInt(e.target.value, 10) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-bold"
                  >
                    <option value={0}>Ground Floor (0)</option>
                    <option value={1}>First Floor (1)</option>
                    <option value={2}>Second Floor (2)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Category</label>
                  <select
                    value={roomForm.category}
                    onChange={(e) => setRoomForm({ ...roomForm, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white capitalize"
                  >
                    <option value="office">Office</option>
                    <option value="lab">Lab</option>
                    <option value="facility">Facility</option>
                    <option value="first_aid">First Aid</option>
                    <option value="emergency">Emergency Exit</option>
                    <option value="security">Security</option>
                    <option value="entrance">Entrance</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={roomForm.department}
                    onChange={(e) => setRoomForm({ ...roomForm, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Facility details..."
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Map Position X (0..1000)</label>
                  <input
                    type="number"
                    value={roomForm.x}
                    onChange={(e) => setRoomForm({ ...roomForm, x: parseFloat(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Map Position Y (0..1000)</label>
                  <input
                    type="number"
                    value={roomForm.y}
                    onChange={(e) => setRoomForm({ ...roomForm, y: parseFloat(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>{editingItem ? 'Save Changes' : 'Save Room to Supabase'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-rose-500/40 rounded-3xl p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 bg-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-extrabold text-white">Confirm Deletion</h3>
              <p className="text-xs text-slate-300 mt-1">
                Are you sure you want to delete <span className="font-bold text-rose-400">"{deleteConfirm.name}"</span>?
                This will delete it from Supabase.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 px-4 rounded-xl text-xs transition"
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-lg shadow-rose-950/60"
              >
                Delete Now
              </button>
            </div>
          </div>
        </div>
      )}

      <QRCodeModal isOpen={isQrModalOpen} onClose={() => setIsQrModalOpen(false)} />
    </div>
  );
}
