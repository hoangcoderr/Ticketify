import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { EVENT_IMAGES, SPECIAL_EVENT_IMAGES } from '../../utils/constants';
import RippleButton from '../../components/common/RippleButton';
import './EventDetail.css';

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedTickets, setExpandedTickets] = useState({});

  // Mock data cho phần "Có thể bạn cũng thích"
  const recommendedEvents = [
    {
      id: 101,
      title: "ART WORKSHOP \"RABBIT & MOON PINEAPPLE SHORTCAKE\"",
      price: 390000,
      date: "20 tháng 09, 2025",
      image: EVENT_IMAGES.IMAGE_1
    },
    {
      id: 102,
      title: "[GARDEN ART] - ART WORKSHOP VẼ TRANH ACRYLIC \"HIỆU ỨNG 3D\"",
      price: 370000,
      date: "21 tháng 09, 2025",
      image: EVENT_IMAGES.IMAGE_2
    },
    {
      id: 103,
      title: "[CAT&MOUSE] MICROWAVE BAND",
      price: 200000,
      date: "21 tháng 09, 2025",
      image: EVENT_IMAGES.IMAGE_3
    },
    {
      id: 104,
      title: "[GARDEN ART] - ART WORKSHOP \" VẼ MÀU ACRYLIC CHẤT LIỆU TÁI CHẾ\"",
      price: 370000,
      date: "23 tháng 09, 2025",
      image: EVENT_IMAGES.IMAGE_4
    },
    {
      id: 105,
      title: "[WORKSHOP] BĂNG ĐÔ ĐÍNH ĐÁ_PHỤ KIỆN TÓC",
      price: 185000,
      date: "25 tháng 09, 2025",
      image: SPECIAL_EVENT_IMAGES.SPECIAL_1
    },
    {
      id: 106,
      title: "Roadtrip to 1900 #67: WUKONG | Friday 26.09.2025",
      price: 450000,
      date: "26 tháng 09, 2025",
      image: SPECIAL_EVENT_IMAGES.SPECIAL_2
    },
    {
      id: 107,
      title: "[Nhà Hát THANH NIÊN] Hài kịch: Lạc lối ở BangKok",
      price: 250000,
      date: "28 tháng 09, 2025",
      image: SPECIAL_EVENT_IMAGES.SPECIAL_3
    },
    {
      id: 108,
      title: "Italia Mistero",
      price: 1500000,
      date: "30 tháng 09, 2025",
      image: SPECIAL_EVENT_IMAGES.SPECIAL_4
    }
  ];

  const handleEventClick = (event) => {
    navigate(`/event/${event.id}`);
  };

  // Mock data - sẽ thay thế bằng API call
  useEffect(() => {
    const fetchEventDetail = async () => {
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Tạo mock data dựa trên ID - bao gồm tất cả sự kiện từ home
        const mockEvents = {
          // Featured Events (Slider chính)
          1: {
            id: 1,
            title: 'Concert Live Music',
            subtitle: 'Buổi hòa nhạc đặc biệt',
            date: '2025-10-15',
            time: '19:00-22:00',
            location: 'Nhà hát Hòa Bình',
            address: 'Số 1 Đường Lê Duẩn, Quận 1, TP.HCM',
            price: 500000,
            image: EVENT_IMAGES.IMAGE_1,
            description: 'Buổi hòa nhạc đặc biệt với sự tham gia của các nghệ sĩ nổi tiếng. Chương trình sẽ mang đến những màn trình diễn ấn tượng và không gian giải trí tuyệt vời cho khán giả.',
            organizer: 'Ticketify',
            category: 'Nhạc sống',
            sponsors: ['Vie ON', 'Vie CHANNEL by DatVietVAC', 'NHÀ TÀI TRỢ KIM CƯƠNG TPBank', 'NHÀ TÀI TRỢ BẠC DOJI'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 1500000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ nghệ sĩ', 'Dịch vụ ưu tiên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 800000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt', 'Quà tặng'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 400000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 600000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 30/9', 'Chỗ ngồi tốt'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 700000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau', 'Quà tặng nhóm'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 1200000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng', 'Dịch vụ ưu tiên', 'Gặp gỡ nghệ sĩ'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 2000000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau', 'Quà tặng trẻ em'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 300000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              }
            ]
          },
          2: {
            id: 2,
            title: 'Theater Performance',
            subtitle: 'Vở kịch nghệ thuật',
            date: '2025-10-20',
            time: '20:00-22:30',
            location: 'Nhà hát Thành phố',
            address: 'Số 7 Công Trường Lam Sơn, Quận 1, TP.HCM',
            price: 300000,
            image: EVENT_IMAGES.IMAGE_2,
            description: 'Vở kịch nghệ thuật đặc sắc với dàn diễn viên tài năng. Câu chuyện cảm động về tình yêu và cuộc sống sẽ mang đến những trải nghiệm sâu sắc cho khán giả.',
            organizer: 'Ticketify',
            category: 'Sân khấu & Nghệ thuật',
            sponsors: ['Nhà hát Thành phố', 'Công ty Nghệ thuật ABC', 'Tài trợ bởi XYZ'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 800000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ diễn viên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 500000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 250000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 350000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 15/10'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 400000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 700000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 1200000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 200000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé'],
                available: true
              }
            ]
          },
          3: {
            id: 3,
            title: 'Sports Event',
            subtitle: 'Giải đấu thể thao',
            date: '2025-10-25',
            time: '14:00-18:00',
            location: 'Sân vận động Quân khu 7',
            address: 'Số 202 Hoàng Văn Thụ, Phường 4, Quận Tân Bình, TP.HCM',
            price: 200000,
            image: EVENT_IMAGES.IMAGE_3,
            description: 'Giải đấu thể thao hấp dẫn với sự tham gia của các vận động viên chuyên nghiệp. Sự kiện sẽ mang đến những trận đấu kịch tính và đầy cảm xúc.',
            organizer: 'Ticketify',
            category: 'Thể thao',
            sponsors: ['Nike', 'Adidas', 'Pepsi', 'Coca Cola'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 500000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ vận động viên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 300000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân đấu tốt'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 150000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 200000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 20/10'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 250000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 400000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 800000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 100000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé'],
                available: true
              }
            ]
          },
          4: {
            id: 4,
            title: 'Music Festival',
            subtitle: 'Lễ hội âm nhạc',
            date: '2025-11-01',
            time: '18:00-23:00',
            location: 'Công viên Lê Văn Tám',
            address: 'Công viên Lê Văn Tám, Quận 1, TP.HCM',
            price: 600000,
            image: EVENT_IMAGES.IMAGE_4,
            description: 'Lễ hội âm nhạc lớn nhất năm với sự tham gia của nhiều nghệ sĩ nổi tiếng. Không gian mở rộng với nhiều sân khấu và hoạt động giải trí đa dạng.',
            organizer: 'Ticketify',
            category: 'Nhạc sống',
            sponsors: ['Spotify', 'Apple Music', 'YouTube Music', 'TikTok'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 1200000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ nghệ sĩ', 'Dịch vụ ưu tiên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 800000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt', 'Quà tặng'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 400000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 500000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 25/10', 'Chỗ ngồi tốt'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 600000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau', 'Quà tặng nhóm'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 1000000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng', 'Dịch vụ ưu tiên', 'Gặp gỡ nghệ sĩ'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 2000000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau', 'Quà tặng trẻ em'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 300000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              }
            ]
          },
          // Special Events
          101: {
            id: 101,
            title: 'Trăng ơi trăng à',
            subtitle: 'Ưu đãi Trung thu',
            date: '2025-09-21',
            time: '19:30-21:30',
            location: 'Sân khấu Thiên Đăng',
            address: 'Số 55/104 Trần Khánh Dư, Quận 1, TP.HCM',
            price: 200000,
            image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
            description: 'Chương trình đặc biệt nhân dịp Trung thu với những tiết mục văn nghệ đặc sắc. Không gian ấm cúng và gần gũi cho cả gia đình.',
            organizer: 'Sân khấu Thiên Đăng',
            category: 'Sân khấu & Nghệ thuật',
            sponsors: ['Moon Cake Company', 'Trung thu Việt Nam'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 400000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ nghệ sĩ'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 250000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 150000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 180000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 15/9'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 200000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 350000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 600000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 100000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé'],
                available: true
              }
            ]
          },
          102: {
            id: 102,
            title: 'MB Vietnam Cup 2025',
            subtitle: 'Pickleball Tournament',
            date: '2025-10-05',
            time: '08:00-17:00',
            location: 'Sân vận động Quân khu 7',
            address: 'Số 202 Hoàng Văn Thụ, Phường 4, Quận Tân Bình, TP.HCM',
            price: 150000,
            image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
            description: 'Giải đấu Pickleball chuyên nghiệp với sự tham gia của các vận động viên hàng đầu. Sự kiện thể thao đầy kịch tính và hấp dẫn.',
            organizer: 'MB Bank',
            category: 'Thể thao',
            sponsors: ['MB Bank', 'Vietcombank', 'Techcombank'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 300000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ vận động viên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 200000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân đấu tốt'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 100000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 120000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 25/9'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 130000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 250000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 500000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 80000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé'],
                available: true
              }
            ]
          },
          103: {
            id: 103,
            title: 'Bóng ma - Rap hát',
            subtitle: 'LÊ HOA',
            date: '2025-10-12',
            time: '20:00-22:00',
            location: '1900 Le Théâtre',
            address: 'Số 1900 Đường Lê Duẩn, Quận 1, TP.HCM',
            price: 250000,
            image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
            description: 'Đêm nhạc rap đặc biệt với sự tham gia của LÊ HOA - một trong những rapper nổi tiếng nhất Việt Nam. Chương trình sẽ mang đến những bản hit đình đám.',
            organizer: '1900 Le Théâtre',
            category: 'Nhạc sống',
            sponsors: ['Rap Việt', 'Hip Hop Vietnam', 'Music Label XYZ'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 500000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ nghệ sĩ'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 350000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 200000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 250000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 5/10'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 280000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 450000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 800000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 150000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé'],
                available: true
              }
            ]
          },
          104: {
            id: 104,
            title: 'Chạm - Live Music',
            subtitle: 'PHƯƠNG LINH & LÊ HIẾU',
            date: '2025-10-18',
            time: '19:30-21:30',
            location: 'Nhà hát Bến Thành',
            address: 'Số 6 Mạc Đĩnh Chi, Phường Bến Nghé, Quận 1, TP.HCM',
            price: 300000,
            image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
            description: 'Đêm nhạc acoustic ấm áp với sự kết hợp của PHƯƠNG LINH & LÊ HIẾU. Những giai điệu nhẹ nhàng và sâu lắng sẽ chạm đến trái tim khán giả.',
            organizer: 'Nhà hát Bến Thành',
            category: 'Nhạc sống',
            sponsors: ['Acoustic Vietnam', 'Folk Music', 'Indie Label'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 600000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ nghệ sĩ'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 400000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 250000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 300000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 10/10'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 350000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 550000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 1000000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 200000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé'],
                available: true
              }
            ]
          },
          // Trending Events
          201: {
            id: 201,
            title: 'EM XINH SAY HI CONCERT',
            subtitle: 'CONCERT ĐÊM 2',
            date: '2025-10-11',
            time: '18:30-21:30',
            location: 'SÂN VẬN ĐỘNG QUỐC GIA MỸ ĐÌNH',
            address: 'Sân vận động Quốc gia Mỹ Đình, Hà Nội',
            price: 800000,
            image: EVENT_IMAGES.IMAGE_1,
            description: 'Concert đặc biệt của EM XINH với những bản hit đình đám. Chương trình sẽ mang đến những màn trình diễn ấn tượng và không gian giải trí tuyệt vời.',
            organizer: 'EM XINH Entertainment',
            category: 'Nhạc sống',
            sponsors: ['Vie ON', 'Vie CHANNEL by DatVietVAC', 'NHÀ TÀI TRỢ KIM CƯƠNG TPBank', 'NHÀ TÀI TRỢ BẠC DOJI'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 2000000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ nghệ sĩ', 'Dịch vụ ưu tiên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 1200000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt', 'Quà tặng'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 600000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 800000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 30/9', 'Chỗ ngồi tốt'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 1000000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau', 'Quà tặng nhóm'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 1800000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng', 'Dịch vụ ưu tiên', 'Gặp gỡ nghệ sĩ'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 3000000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau', 'Quà tặng trẻ em'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 500000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              }
            ]
          },
          202: {
            id: 202,
            title: 'WATERBOMB 2025',
            subtitle: 'HO CHI MINH',
            date: '2025-11-15',
            time: '14:00-22:00',
            location: 'VAN PHUC CITY',
            address: 'Van Phuc City, Quận 7, TP.HCM',
            price: 500000,
            image: EVENT_IMAGES.IMAGE_2,
            description: 'Lễ hội âm nhạc điện tử lớn nhất Việt Nam với sự tham gia của các DJ quốc tế. Không gian mở rộng với nhiều sân khấu và hoạt động giải trí đa dạng.',
            organizer: 'WATERBOMB Vietnam',
            category: 'Nhạc sống',
            sponsors: ['EDM Vietnam', 'Electronic Music', 'Festival Organizer'],
            ticketCategories: [
              {
                id: 1,
                name: 'VIP',
                price: 1200000,
                description: 'Vé VIP với chỗ ngồi tốt nhất',
                benefits: ['Chỗ ngồi VIP', 'Quà tặng đặc biệt', 'Gặp gỡ DJ', 'Dịch vụ ưu tiên'],
                available: true
              },
              {
                id: 2,
                name: 'Standard',
                price: 800000,
                description: 'Vé thường với view đẹp',
                benefits: ['Chỗ ngồi tiêu chuẩn', 'View sân khấu tốt', 'Quà tặng'],
                available: true
              },
              {
                id: 3,
                name: 'Student',
                price: 400000,
                description: 'Vé sinh viên với giá ưu đãi',
                benefits: ['Giá ưu đãi', 'Cần thẻ sinh viên', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              },
              {
                id: 4,
                name: 'Early Bird',
                price: 500000,
                description: 'Vé mua sớm với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ áp dụng đến 1/11', 'Chỗ ngồi tốt'],
                available: true
              },
              {
                id: 5,
                name: 'Group (5+ người)',
                price: 600000,
                description: 'Vé nhóm từ 5 người trở lên',
                benefits: ['Giá ưu đãi nhóm', 'Chỗ ngồi gần nhau', 'Quà tặng nhóm'],
                available: true
              },
              {
                id: 6,
                name: 'Premium',
                price: 1000000,
                description: 'Vé cao cấp với nhiều ưu đãi',
                benefits: ['Chỗ ngồi premium', 'Quà tặng', 'Dịch vụ ưu tiên', 'Gặp gỡ DJ'],
                available: true
              },
              {
                id: 7,
                name: 'Family (2+2)',
                price: 2000000,
                description: 'Vé gia đình cho 2 người lớn + 2 trẻ em',
                benefits: ['Giá ưu đãi gia đình', 'Chỗ ngồi gần nhau', 'Quà tặng trẻ em'],
                available: true
              },
              {
                id: 8,
                name: 'Last Minute',
                price: 300000,
                description: 'Vé cuối cùng với giá tốt',
                benefits: ['Giá ưu đãi', 'Chỉ còn ít vé', 'Chỗ ngồi tiêu chuẩn'],
                available: true
              }
            ]
          }
        };

        const eventData = mockEvents[id] || mockEvents[1];
        setEvent(eventData);
      } catch (error) {
        console.error('Error fetching event detail:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetail();
  }, [id]);

  const toggleTicketCategory = (categoryId) => {
    setExpandedTickets(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const handleBuyTicket = () => {
    alert('Chức năng mua vé sẽ được triển khai sau!');
  };

  if (loading) {
    return (
      <div className="event-detail-loading">
        <div className="loading-spinner"></div>
        <p>Đang tải thông tin sự kiện...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-detail-error">
        <h2>Sự kiện không tồn tại</h2>
        <RippleButton onClick={() => navigate('/')} className="back-button ripple-subtle">
          Quay lại trang chủ
        </RippleButton>
      </div>
    );
  }

  return (
    <div className="event-detail">
      {/* Phần trên - Thông tin vé */}
      <div className="event-info-section">
        <div className="event-info-container">
          <div className="event-info-left">
            <h1 className="event-title">{event.title}</h1>
            <p className="event-subtitle">{event.subtitle}</p>
            
            <div className="event-details">
              <div className="detail-item">
                <span className="detail-icon">📅</span>
                <span className="detail-text">{event.time}, {event.date}</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">📍</span>
                <span className="detail-text">{event.location}</span>
              </div>
              <div className="detail-item">
                <span className="detail-text">{event.address}</span>
              </div>
            </div>

            <div className="price-section">
              <span className="price-label">Giá từ</span>
              <span className="price-amount">{event.price.toLocaleString()} ₫</span>
            </div>

            <RippleButton className="buy-ticket-btn" onClick={handleBuyTicket}>
              Chọn lịch diễn
            </RippleButton>
          </div>

          <div className="event-info-right">
            <div className="poster-container">
              <img src={event.image} alt={event.title} className="poster-image" />
            </div>
          </div>
        </div>
      </div>

      {/* Phần giữa - Giới thiệu (chuyển lên trước) */}
      <div className="event-description-section">
        <div className="description-container">
          <h2 className="description-title">Giới thiệu</h2>
          
          <div className="description-content">
            <h3 className="event-title-large">{event.title}</h3>
            
            <div className="description-image">
              <img src={event.image} alt={event.title} />
            </div>
            
            <div className="description-text">
              <h4>Về sự kiện</h4>
              <p>{event.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Phần dưới - Thông tin vé */}
      <div className="ticket-info-section">
        <div className="ticket-info-container">
          <h2 className="ticket-info-title">Thông tin vé</h2>
          <div className="ticket-categories">
            {event.ticketCategories && event.ticketCategories.map((category) => (
              <div key={category.id} className="ticket-category">
                <div className="category-header" onClick={() => toggleTicketCategory(category.id)}>
                  <div className="category-toggle">
                    <div className={`toggle-arrow ${expandedTickets[category.id] ? 'expanded' : ''}`}></div>
                  </div>
                  <div className="category-info">
                    <h3 className="category-name">{category.name}</h3>
                    <p className="category-description">{category.description}</p>
                  </div>
                  <div className="category-price">
                    <span className="price-amount">{category.price.toLocaleString()} ₫</span>
                    <span className="price-status">{category.available ? 'Còn vé' : 'Hết vé'}</span>
                  </div>
                </div>
                {expandedTickets[category.id] && (
                  <div className="category-content">
                    <div className="benefits-list">
                      <h4>Quyền lợi:</h4>
                      <ul>
                        {category.benefits.map((benefit, index) => (
                          <li key={index}>{benefit}</li>
                        ))}
                      </ul>
                    </div>
                    <RippleButton className="select-ticket-btn">Chọn vé này</RippleButton>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section Divider */}
      <div className="section-divider"></div>

      {/* Phần "Có thể bạn cũng thích" */}
      <div className="recommended-events-section">
        <div className="recommended-events-container">
          <h2 className="recommended-events-title">Có thể bạn cũng thích</h2>
          <div className="recommended-events-grid">
            {recommendedEvents.map((recommendedEvent) => (
              <div key={recommendedEvent.id} className="recommended-event-card" onClick={() => handleEventClick(recommendedEvent)}>
                <div className="recommended-event-image">
                  <img src={recommendedEvent.image} alt={recommendedEvent.title} />
                </div>
                <div className="recommended-event-info">
                  <h3 className="recommended-event-title">{recommendedEvent.title}</h3>
                  <div className="recommended-event-price">Từ {recommendedEvent.price.toLocaleString()} ₫</div>
                  <div className="recommended-event-date">{recommendedEvent.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Section */}
      <footer className="event-detail-footer">
        <div className="footer-container">
          <div className="footer-content">
            {/* Column 1: Liên hệ */}
            <div className="footer-column">
              <h3 className="footer-column-title">Liên hệ</h3>
              <div className="footer-contact">
                <div className="contact-item">
                  <span className="contact-label">Hotline:</span>
                  <div className="contact-info">
                    <div className="contact-hours">Thứ 2 - Chủ Nhật (8:00 - 23:00)</div>
                    <div className="contact-phone">1900.6408</div>
                  </div>
                </div>
                <div className="contact-item">
                  <span className="contact-label">Email:</span>
                  <div className="contact-info">
                    <div className="contact-email">cskh@ticketify.vn</div>
                  </div>
                </div>
                <div className="contact-item">
                  <span className="contact-label">Địa chỉ:</span>
                  <div className="contact-info">
                    <div className="contact-address">Tầng 1, Tòa nhà 01, Đường 01, Quận 01, TP.HCM</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Về Ticketify */}
            <div className="footer-column">
              <h3 className="footer-column-title">Về Ticketify</h3>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Giới thiệu</a></li>
                <li><a href="#" className="footer-link">Tuyển dụng</a></li>
                <li><a href="#" className="footer-link">Chính sách bảo mật</a></li>
                <li><a href="#" className="footer-link">Điều khoản sử dụng</a></li>
              </ul>
            </div>

            {/* Column 3: Hỗ trợ */}
            <div className="footer-column">
              <h3 className="footer-column-title">Hỗ trợ</h3>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Câu hỏi thường gặp</a></li>
                <li><a href="#" className="footer-link">Hướng dẫn đặt vé</a></li>
                <li><a href="#" className="footer-link">Hướng dẫn thanh toán</a></li>
                <li><a href="#" className="footer-link">Liên hệ hỗ trợ</a></li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="footer-bottom">
            <div className="footer-copyright">
              © 2025 Ticketify. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default EventDetail;