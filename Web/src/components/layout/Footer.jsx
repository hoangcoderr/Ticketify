import {
  Phone,
  Mail,
  MapPin,
  FileText,
  Shield,
  Scale,
  RefreshCw,
  Truck,
  CreditCard,
  Smartphone,
} from "lucide-react";
import Logo from "@/assets/logo-ticket.png";

function Footer() {
  return (
    <footer className="bg-gradient-to-b from-gray-900 via-gray-800 to-black text-gray-300 border-t border-gray-700/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        {/* --- Top section --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 mb-10 md:mb-14">
          {/* --- Contact Info --- */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-6">
              <img
                src={Logo}
                alt="TicketBox Logo"
                className="h-[70px] sm:h-[90px] md:h-[100px] w-auto"
              />
            </div>

            <div className="space-y-5">
              <div className="flex flex-col items-center md:items-start md:flex-row md:gap-3">
                <Phone className="w-5 h-5 text-green-500 mt-1 mb-2 md:mb-0" />
                <div>
                  <p className="text-sm text-gray-400">
                    Thứ 2 - Chủ Nhật (8:00 - 23:00)
                  </p>
                  <p className="text-lg md:text-xl font-semibold text-white mt-1">
                    1900.6408
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center md:items-start md:flex-row md:gap-3">
                <Mail className="w-5 h-5 text-green-500 mt-1 mb-2 md:mb-0" />
                <div>
                  <p className="text-sm text-gray-400">Email</p>
                  <a
                    href="mailto:support@ticketbox.vn"
                    className="text-white hover:text-green-500 transition-colors text-sm break-all"
                  >
                    support@ticketbox.vn
                  </a>
                </div>
              </div>

              <div className="flex flex-col items-center md:items-start md:flex-row md:gap-3">
                <MapPin className="w-5 h-5 text-green-500 mt-1 mb-2 md:mb-0 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-400 mb-1">Văn phòng chính</p>
                  <p className="text-sm leading-relaxed text-gray-300 max-w-xs mx-auto md:mx-0">
                    Tầng 12, Tòa nhà Viettel, 285 Cách Mạng Tháng Tám, Phường
                    Hòa Hưng, TP. Hồ Chí Minh
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* --- Customer & Organizer Links --- */}
          <div className="space-y-8 text-center md:text-left">
            <div>
              <h3 className="text-sm font-semibold text-green-500 uppercase tracking-wider mb-3 flex justify-center md:justify-start items-center gap-2">
                <FileText className="w-4 h-4" />
                Dành cho Khách hàng
              </h3>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-sm hover:text-white transition-colors inline-block"
                  >
                    Điều khoản sử dụng cho khách hàng
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-green-500 uppercase tracking-wider mb-3 flex justify-center md:justify-start items-center gap-2">
                <FileText className="w-4 h-4" />
                Dành cho Ban tổ chức
              </h3>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-sm hover:text-white transition-colors inline-block"
                  >
                    Điều khoản sử dụng cho ban tổ chức
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* --- Company Info --- */}
          <div className="text-center md:text-left">
            <h3 className="text-sm font-semibold text-green-500 uppercase tracking-wider mb-3 flex justify-center md:justify-start items-center gap-2">
              <Scale className="w-4 h-4" />
              Về công ty chúng tôi
            </h3>
            <ul className="space-y-2">
              {[
                { icon: Shield, text: "Quy chế hoạt động" },
                { icon: Shield, text: "Chính sách bảo mật thông tin" },
                {
                  icon: Scale,
                  text: "Cơ chế giải quyết tranh chấp/ khiếu nại",
                },
                { icon: RefreshCw, text: "Chính sách đổi trả và kiểm hàng" },
                { icon: Truck, text: "Điều kiện vận chuyển và giao nhận" },
                { icon: CreditCard, text: "Phương thức thanh toán" },
              ].map((item, index) => (
                <li key={index}>
                  <a
                    href="#"
                    className="text-sm inline-flex items-center gap-2 hover:text-white transition-colors group"
                  >
                    <item.icon className="w-3.5 h-3.5 text-gray-500 group-hover:text-green-500 transition-colors" />
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* --- App Section --- */}
        <div className="border-t border-gray-700/40 pt-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          {[
            {
              title: "Ứng dụng TicketBox",
              subtitle: "Dành cho khách hàng",
            },
            {
              title: "Ứng dụng check-in cho Ban tổ chức",
              subtitle: "Dễ dàng quản lý sự kiện của bạn",
            },
          ].map((app, i) => (
            <div key={i} className="space-y-3 text-center md:text-left">
              <h3 className="text-sm font-semibold text-white flex justify-center md:justify-start items-center gap-2">
                <Smartphone className="w-4 h-4 text-green-500" />
                {app.title}
              </h3>
              <p className="text-xs text-gray-400">{app.subtitle}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                <a
                  href="#"
                  className="block w-32 sm:w-36 hover:scale-105 transition-transform duration-200"
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                    alt="Google Play"
                    className="w-full h-auto"
                  />
                </a>
                <a
                  href="#"
                  className="block w-32 sm:w-36 hover:scale-105 transition-transform duration-200"
                >
                  <img
                    src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                    alt="App Store"
                    className="w-full h-auto"
                  />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
