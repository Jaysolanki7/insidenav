import React, { useEffect, useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import Header from "../components/Header";
import FloorMap from "../components/Map/FloorMap";
import FloorSelector from "../components/Map/FloorSelector";
import QuickFilterBar from "../components/Map/QuickFilterBar";
import RoomDetailCard from "../components/Map/RoomDetailCard";
import StartingLocationModal from "../components/Map/StartingLocationModal";
import SearchModal from "../components/Search/SearchModal";
import AIAssistantDrawer from "../components/AI/AIAssistantDrawer";
import { useNavigation } from "../context/NavigationContext";
import { fetchFloorMap, fetchBuildingById } from "../api/client";
import {
  Navigation,
  X,
  Building2,
  Footprints,
  Layers,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  QrCode,
} from "lucide-react";

export default function MapPage() {
  const { buildingCode } = useParams();
  const [searchParams] = useSearchParams();
  const {
    currentFloor,
    setCurrentFloor,
    activeRoute,
    clearRoute,
    startNode,
    setStartFromQR,
    navigateTo,
    activeBuilding,
    setActiveBuilding,
  } = useNavigation();
  const [floorData, setFloorData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [showStartModal, setShowStartModal] = useState(true);

  useEffect(() => {
    if (buildingCode) {
      setActiveBuilding(buildingCode);
    }
  }, [buildingCode, setActiveBuilding]);

  const activeBuildingCode =
    buildingCode || activeBuilding || "jit-college-main";

  // Read QR starting position, destination and floor query parameters from URL
  // Example: /map?qr=NODE_MAIN_ENTRANCE or /map?floor=0&dest=r-102
  useEffect(() => {
    const qrParam =
      searchParams.get("qr") ||
      searchParams.get("entrance") ||
      searchParams.get("start");
    const floorParam = searchParams.get("floor");
    const destParam =
      searchParams.get("dest") ||
      searchParams.get("room") ||
      searchParams.get("to");

    if (floorParam !== null && floorParam !== undefined) {
      setCurrentFloor(parseInt(floorParam, 10));
    }

    if (qrParam) {
      setStartFromQR(qrParam);
    } else {
      // If user navigated to map without a specific QR, ask where they are standing right now
      const seen = sessionStorage.getItem("insideNav_startPromptSeen");
      if (!seen) {
        setShowStartModal(true);
        sessionStorage.setItem("insideNav_startPromptSeen", "true");
      }
    }

    if (destParam) {
      navigateTo(destParam);
    }
  }, [searchParams]);

  // Load building meta & floor data from FastAPI backend if connected
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const building = await fetchBuildingById(activeBuildingCode);
        const data = await fetchFloorMap(activeBuildingCode, currentFloor);
        setFloorData(data);
      } catch (err) {
        // Local state already has authoritative JIT Ground Floor data
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [activeBuildingCode, currentFloor]);

  return (
    <div className="min-h-screen bg-[#F5F7F5] flex flex-col overflow-hidden text-[#17251F]">
      <Header />

      {/* Building Header Banner */}
      <div className="bg-white border-b border-[#E4EAE5] px-4 py-2 flex items-center justify-between z-20 text-xs shadow-2xs">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#147D55]" />
          <span className="font-bold text-[#17251F]">
            {activeBuilding === "symd-college"
              ? "S.Y.M.D. COLLEGE"
              : activeBuilding === "jry-pharmacy-college"
                ? "JRY PHARMACY COLLEGE"
                : "J.I.T. (COLLEGE BUILDING)"}
          </span>
          <span className="text-[#68766F]">•</span>
          <span className="text-[#147D55] font-semibold">
            {currentFloor === 2
              ? "Second Floor (DRG. JIT/P/4)"
              : currentFloor === 1
                ? "First Floor (DRG. JIT/P/3)"
                : "Ground Floor (DRG. JIT/P/2)"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="text-[#68766F] hidden sm:inline">Start Point:</span>
          <button
            type="button"
            onClick={() => setShowStartModal(true)}
            className="text-[#147D55] bg-[#E8F3ED] hover:bg-[#D8ECDF] border border-[#C7E3D4] px-2.5 py-1 rounded-[6px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs hover:scale-102 active:scale-98"
            title="Click to set or change your current starting location"
          >
            <QrCode className="w-3.5 h-3.5 text-[#147D55]" />
            <span className="truncate max-w-[130px] sm:max-w-none">
              {startNode?.name?.split(" ")[0] ||
                (currentFloor >= 1 ? "West Staircase" : "Main Entrance")}
            </span>
            <span className="text-[10px] text-[#147D55]/80 underline decoration-dotted font-normal ml-0.5">
              Change
            </span>
          </button>
        </div>
      </div>

      <main className="flex-1 relative flex items-center justify-center overflow-hidden">
        <FloorSelector availableFloors={[0, 1, 2]} />
        <QuickFilterBar />

        {/* Active Route Indoor Navigation Banner */}
        {activeRoute && (
          <div className="absolute top-16 sm:top-4 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-auto max-w-lg z-30 bg-white/95 backdrop-blur-md border border-[#C7E3D4] p-3 sm:px-4 sm:py-3 rounded-[16px] shadow-[0_8px_24px_-4px_rgba(16,59,46,0.12)] space-y-2 animate-scale-reveal hover-lift-3d">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#147D55] text-white rounded-[10px] flex items-center justify-center shadow-xs shrink-0">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-[#17251F] text-sm flex items-center gap-1.5">
                    <span>{activeRoute.start_name}</span>
                    <span className="text-[#147D55]">➔</span>
                    <span>{activeRoute.destination_name}</span>
                  </h4>
                  <div className="flex items-center gap-2.5 text-xs text-[#68766F] pt-0.5">
                    <span className="flex items-center gap-1 text-[#147D55] font-semibold">
                      <Footprints className="w-3.5 h-3.5" />
                      {activeRoute.distance_meters}m (~
                      {activeRoute.estimated_seconds}s walk)
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-[#68766F]">
                      <Layers className="w-3.5 h-3.5 text-[#147D55]" />
                      {currentFloor === 1
                        ? "First Floor Corridor"
                        : "Ground Floor Corridor"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowSteps(!showSteps)}
                  className="px-2.5 py-1.5 text-[#17251F] hover:bg-[#F5F7F5] border border-[#E4EAE5] rounded-[8px] transition-all duration-200 text-xs flex items-center gap-1 font-semibold cursor-pointer btn-interactive"
                >
                  <span>Steps</span>
                  {showSteps ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={clearRoute}
                  className="p-1.5 text-[#68766F] hover:text-[#C94B4B] hover:bg-[#FEF2F2] rounded-[8px] transition-all duration-200 cursor-pointer btn-interactive"
                  title="Clear Navigation Route"
                  aria-label="Clear route"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Step-by-step guidance list */}
            {showSteps && activeRoute.instructions && (
              <div className="pt-2 border-t border-[#E4EAE5] space-y-1 text-xs text-[#17251F] panel-enter-up max-h-48 overflow-y-auto">
                {activeRoute.instructions.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 py-1 px-2.5 rounded-[8px] bg-[#F5F7F5]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#147D55] shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <FloorMap floorData={floorData} loading={loading} />

        <RoomDetailCard />
        <SearchModal />
        <StartingLocationModal
          isOpen={showStartModal}
          onClose={() => setShowStartModal(false)}
        />
        <AIAssistantDrawer />
      </main>
    </div>
  );
}
