import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import RippleButton from "../common/RippleButton";

function EventDetailHeader() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between mb-6">
      <RippleButton
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 px-3 py-2 text-sm text-gray-300 transition-all border border-gray-700 rounded-lg bg-gray-800/50 hover:bg-gray-700/50"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="hidden sm:inline">Quay lại</span>
      </RippleButton>
    </div>
  );
}

export default EventDetailHeader;
