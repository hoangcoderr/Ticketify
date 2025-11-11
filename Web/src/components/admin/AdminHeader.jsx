import React from "react";
import { TrendingUp } from "lucide-react";

const AdminHeader = ({
  title,
  subtitle,
  showStatus = true,
  children,
  align = "between", // "between" | "center"
}) => {
  return (
    <header className="border-b border-white/10 bg-gray-900/50 backdrop-blur-sm">
      <div className="px-8 py-6">
        {align === "center" ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            {subtitle && (
              <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
            )}
          </div>
        ) : (
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            {subtitle && (
              <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-4">
            {children}
            {showStatus && (
              <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 rounded-lg border border-green-500/20">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-sm font-medium text-green-400">
                  Hoạt động tốt
                </span>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </header>
  );
};

export default AdminHeader;
