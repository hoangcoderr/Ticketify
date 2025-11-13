import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { handleGoogleCallback } from "@/services/authService.js";
import { Chrome, Loader2, CheckCircle, AlertCircle } from "lucide-react";

function GoogleCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("processing"); // processing, success, error
  const [message, setMessage] = useState("Đang xử lý đăng nhập...");
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
        console.log("🚀 GoogleCallback component mounted");
    console.log("🌐 Current URL:", window.location.href);
    console.log("📍 Search params:", window.location.search);
    const processCallback = async () => {
      try {
        // Get authorization code from URL
                const fullUrl = window.location.href;
        const code = searchParams.get("code");
        const error = searchParams.get("error");
            const debug = {
          fullUrl,
          hasCode: !!code,
          codeLength: code?.length || 0,
          hasError: !!error,
          error: error || "None",
          timestamp: new Date().toISOString(),
        };
         console.log(" Step 1: URL received from Google");
      console.log("   Full URL:", window.location.href);
      console.log("   Code:", code ? "✅ Present" : "❌ Missing");
           console.log("=".repeat(80));
        console.log("🔐 GOOGLE OAUTH CALLBACK DEBUG");
        console.log("=".repeat(80));
        console.log("📍 Full URL:", fullUrl);
        console.log("📍 Code Present:", debug.hasCode ? "✅ YES" : "❌ NO");
        console.log("📍 Code Length:", debug.codeLength);
        console.log("📍 Code Value:", code ? `${code.substring(0, 50)}...` : "NULL");
        console.log("📍 Error:", error || "None");
        console.log("📍 All params:", Object.fromEntries(searchParams.entries()));
        console.log("=".repeat(80));
        // Check for errors from Google
        if (error) {
          console.error("❌ Google OAuth error:", error);
          setStatus("error");
          setMessage("Đăng nhập Google thất bại. Vui lòng thử lại!");
          
          // Redirect to home after 3 seconds
          setTimeout(() => {
            navigate("/");
          }, 3000);
          return;
        }

        // Check if code exists
        if (!code) {
          console.error("❌ No authorization code found");
          setStatus("error");
          setMessage("Không tìm thấy mã xác thực. Vui lòng thử lại!");
          
          setTimeout(() => {
            navigate("/");
          }, 3000);
          return;
        }
        console.log("📤 Sending code to backend...");
      console.log("   Backend URL:", `${import.meta.env.VITE_API_BASE_URL}/api/users/auth/oauth2/callback`);
      console.log("   Request body:", { code: `${code.substring(0, 30)}...` });
        console.log("🔐 Processing Google callback with code:", code);

        // Send code to backend
        const result = await handleGoogleCallback(code);

        console.log("✅ Google callback processed successfully:", result);

        setStatus("success");
        setIsNewUser(result.isNewUser);
        setMessage(
          result.isNewUser
            ? "Tạo tài khoản thành công! Đang chuyển hướng..."
            : "Đăng nhập thành công! Đang chuyển hướng..."
        );

        // Dispatch login event
        window.dispatchEvent(new CustomEvent("auth:login", { 
          detail: result.user 
        }));

        // Redirect to home after 2 seconds
        setTimeout(() => {
          navigate("/");
        }, 2000);

      } catch (error) {
        console.error("❌ Error processing Google callback:", error);
        setStatus("error");
        setMessage(error.message || "Đăng nhập Google thất bại. Vui lòng thử lại!");
        
        // Redirect to home after 3 seconds
        setTimeout(() => {
          navigate("/");
        }, 3000);
      }
    };

    processCallback();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800/50 backdrop-blur-xl border border-gray-700 rounded-2xl p-8 shadow-2xl">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {status === "processing" && (
            <div className="relative">
              <Chrome className="w-16 h-16 text-red-500" />
              <Loader2 className="w-6 h-6 text-green-500 absolute -bottom-1 -right-1 animate-spin" />
            </div>
          )}
          {status === "success" && (
            <div className="relative">
              <Chrome className="w-16 h-16 text-red-500" />
              <CheckCircle className="w-6 h-6 text-green-500 absolute -bottom-1 -right-1" />
            </div>
          )}
          {status === "error" && (
            <div className="relative">
              <Chrome className="w-16 h-16 text-red-500 opacity-50" />
              <AlertCircle className="w-6 h-6 text-red-500 absolute -bottom-1 -right-1" />
            </div>
          )}
        </div>

        {/* Message */}
        <h2 className="text-2xl font-bold text-center text-white mb-2">
          {status === "processing" && "Đang xử lý..."}
          {status === "success" && (isNewUser ? "Chào mừng!" : "Đăng nhập thành công!")}
          {status === "error" && "Có lỗi xảy ra"}
        </h2>

        <p className="text-center text-gray-400 mb-6">
          {message}
        </p>

        {/* Progress Bar */}
        {status === "processing" && (
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-green-600 to-green-500 h-full animate-pulse" />
          </div>
        )}

        {/* Success Animation */}
        {status === "success" && (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500/10 rounded-full mb-4 animate-bounce">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            {isNewUser && (
              <p className="text-sm text-gray-400">
                Tài khoản của bạn đã được tạo thành công!
              </p>
            )}
          </div>
        )}

        {/* Error Message */}
        {status === "error" && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
            <p className="text-sm text-red-400">
              Đang chuyển về trang chủ...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default GoogleCallback;