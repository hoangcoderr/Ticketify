import React, { useState, useEffect } from 'react';
import '../styles/Home.css';
import EventSlider from '../components/events/EventCards/EventSlider';
import SpecialEvents from '../components/events/SpecialEvents/SpecialEvents';
import TrendingEvents from '../components/events/TrendingEvents/TrendingEvents';
import ForYou from '../components/events/ForYou/ForYou';
import ThisWeekend from '../components/events/ThisWeekend/ThisWeekend';
import LiveMusic from '../components/events/LiveMusic/LiveMusic';
import StageArts from '../components/events/StageArts/StageArts';
import OtherCategories from '../components/events/OtherCategories/OtherCategories';
import InterestingDestinations from '../components/events/InterestingDestinations/InterestingDestinations';
import Footer from '../components/Footer/Footer';
import { EVENT_IMAGES, SPECIAL_EVENT_IMAGES } from '../utils/constants';

function Home() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [specialEvents, setSpecialEvents] = useState([]);
  const [trendingEvents, setTrendingEvents] = useState([]);
  const [forYouEvents, setForYouEvents] = useState([]);
  const [weekendEvents, setWeekendEvents] = useState([]);
  const [liveMusicEvents, setLiveMusicEvents] = useState([]);
  const [stageArtsEvents, setStageArtsEvents] = useState([]);
  const [otherCategoriesEvents, setOtherCategoriesEvents] = useState([]);
  const [interestingDestinations, setInterestingDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock data cho slider chính
  useEffect(() => {
    const mockEvents = [
      {
        id: 1,
        title: 'Concert Live Music',
        subtitle: 'Buổi hòa nhạc đặc biệt',
        image: EVENT_IMAGES.IMAGE_1,
        type: 'MUSIC',
        price: 500000,
        date: '2025-10-15',
        time: '19:00-22:00',
        location: 'Nhà hát Hòa Bình',
        address: 'Số 1 Đường Lê Duẩn, Quận 1, TP.HCM',
        description: 'Buổi hòa nhạc đặc biệt với sự tham gia của các nghệ sĩ nổi tiếng. Chương trình sẽ mang đến những màn trình diễn ấn tượng và không gian giải trí tuyệt vời cho khán giả.',
        organizer: 'Ticketify',
        category: 'Nhạc sống',
        sponsors: ['Vie ON', 'Vie CHANNEL by DatVietVAC', 'NHÀ TÀI TRỢ KIM CƯƠNG TPBank', 'NHÀ TÀI TRỢ BẠC DOJI']
      },
      {
        id: 2,
        title: 'Theater Performance',
        subtitle: 'Vở kịch nghệ thuật',
        image: EVENT_IMAGES.IMAGE_2,
        type: 'THEATER',
        price: 300000,
        date: '2025-10-20',
        time: '20:00-22:30',
        location: 'Nhà hát Thành phố',
        address: 'Số 7 Công Trường Lam Sơn, Quận 1, TP.HCM',
        description: 'Vở kịch nghệ thuật đặc sắc với dàn diễn viên tài năng. Câu chuyện cảm động về tình yêu và cuộc sống sẽ mang đến những trải nghiệm sâu sắc cho khán giả.',
        organizer: 'Ticketify',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Nhà hát Thành phố', 'Công ty Nghệ thuật ABC', 'Tài trợ bởi XYZ']
      },
      {
        id: 3,
        title: 'Sports Event',
        subtitle: 'Giải đấu thể thao',
        image: EVENT_IMAGES.IMAGE_3,
        type: 'SPORTS',
        price: 200000,
        date: '2025-10-25',
        time: '14:00-18:00',
        location: 'Sân vận động Quân khu 7',
        address: 'Số 202 Hoàng Văn Thụ, Phường 4, Quận Tân Bình, TP.HCM',
        description: 'Giải đấu thể thao hấp dẫn với sự tham gia của các vận động viên chuyên nghiệp. Sự kiện sẽ mang đến những trận đấu kịch tính và đầy cảm xúc.',
        organizer: 'Ticketify',
        category: 'Thể thao',
        sponsors: ['Nike', 'Adidas', 'Pepsi', 'Coca Cola']
      },
      {
        id: 4,
        title: 'Music Festival',
        subtitle: 'Lễ hội âm nhạc',
        image: EVENT_IMAGES.IMAGE_4,
        type: 'MUSIC',
        price: 600000,
        date: '2025-11-01',
        time: '18:00-23:00',
        location: 'Công viên Lê Văn Tám',
        address: 'Công viên Lê Văn Tám, Quận 1, TP.HCM',
        description: 'Lễ hội âm nhạc lớn nhất năm với sự tham gia của nhiều nghệ sĩ nổi tiếng. Không gian mở rộng với nhiều sân khấu và hoạt động giải trí đa dạng.',
        organizer: 'Ticketify',
        category: 'Nhạc sống',
        sponsors: ['Spotify', 'Apple Music', 'YouTube Music', 'TikTok']
      }
    ];

    // Mock data cho sự kiện đặc biệt
    const mockSpecialEvents = [
      {
        id: 101,
        title: 'Trăng ơi trăng à',
        subtitle: 'Ưu đãi Trung thu',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
        price: 200000,
        date: '2025-09-21',
        time: '19:30-21:30',
        location: 'Sân khấu Thiên Đăng',
        address: 'Số 55/104 Trần Khánh Dư, Quận 1, TP.HCM',
        description: 'Chương trình đặc biệt nhân dịp Trung thu với những tiết mục văn nghệ đặc sắc. Không gian ấm cúng và gần gũi cho cả gia đình.',
        organizer: 'Sân khấu Thiên Đăng',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Moon Cake Company', 'Trung thu Việt Nam']

        

      },
      {
        id: 102,
        title: 'MB Vietnam Cup 2025',
        subtitle: 'Pickleball Tournament',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
        price: 150000,
        date: '2025-10-05',
        time: '08:00-17:00',
        location: 'Sân vận động Quân khu 7',
        address: 'Số 202 Hoàng Văn Thụ, Phường 4, Quận Tân Bình, TP.HCM',
        description: 'Giải đấu Pickleball chuyên nghiệp với sự tham gia của các vận động viên hàng đầu. Sự kiện thể thao đầy kịch tính và hấp dẫn.',
        organizer: 'MB Bank',
        category: 'Thể thao',
        sponsors: ['MB Bank', 'Vietcombank', 'Techcombank']
      },
      {
        id: 103,
        title: 'Bóng ma - Rap hát',
        subtitle: 'LÊ HOA',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
        price: 250000,
        date: '2025-10-12',
        time: '20:00-22:00',
        location: '1900 Le Théâtre',
        address: 'Số 1900 Đường Lê Duẩn, Quận 1, TP.HCM',
        description: 'Đêm nhạc rap đặc biệt với sự tham gia của LÊ HOA - một trong những rapper nổi tiếng nhất Việt Nam. Chương trình sẽ mang đến những bản hit đình đám.',
        organizer: '1900 Le Théâtre',
        category: 'Nhạc sống',
        sponsors: ['Rap Việt', 'Hip Hop Vietnam', 'Music Label XYZ']
      },
      {
        id: 104,
        title: 'Chạm - Live Music',
        subtitle: 'PHƯƠNG LINH & LÊ HIẾU',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
        price: 300000,
        date: '2025-10-18',
        time: '19:30-21:30',
        location: 'Nhà hát Bến Thành',
        address: 'Số 6 Mạc Đĩnh Chi, Phường Bến Nghé, Quận 1, TP.HCM',
        description: 'Đêm nhạc acoustic ấm áp với sự kết hợp của PHƯƠNG LINH & LÊ HIẾU. Những giai điệu nhẹ nhàng và sâu lắng sẽ chạm đến trái tim khán giả.',
        organizer: 'Nhà hát Bến Thành',
        category: 'Nhạc sống',
        sponsors: ['Acoustic Vietnam', 'Folk Music', 'Indie Label']
      },
      {
        id: 105,
        title: 'ANNA KARENINA',
        subtitle: 'EIFMAN BALLET',
        image: EVENT_IMAGES.IMAGE_1,
        price: 800000,
        date: '2025-11-05',
        time: '19:30-21:30',
        location: 'Nhà hát Thành phố',
        address: 'Số 7 Công Trường Lam Sơn, Quận 1, TP.HCM',
        description: 'Vở ballet kinh điển ANNA KARENINA do đoàn EIFMAN BALLET trình diễn. Một tác phẩm nghệ thuật đỉnh cao với những động tác múa tuyệt đẹp.',
        organizer: 'EIFMAN BALLET',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Russian Cultural Center', 'Ballet Academy', 'Art Foundation']
      },
      {
        id: 106,
        title: 'TUNG HOÀNH PATTAYA',
        subtitle: 'Hài kịch tâm lý',
        image: EVENT_IMAGES.IMAGE_2,
        price: 180000,
        date: '2025-11-10',
        time: '20:00-22:00',
        location: 'Sân khấu 5B',
        address: 'Số 5B Võ Văn Tần, Quận 3, TP.HCM',
        description: 'Vở hài kịch tâm lý hấp dẫn với những tình huống hài hước và cảm động. Câu chuyện về tình yêu và cuộc sống sẽ mang đến những tiếng cười sảng khoái.',
        organizer: 'Sân khấu 5B',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Comedy Club', 'Theater Group ABC', 'Entertainment Company']
      }
    ];

    // Mock data cho sự kiện xu hướng
    const mockTrendingEvents = [
      {
        id: 201,
        title: 'EM XINH SAY HI CONCERT',
        subtitle: 'CONCERT ĐÊM 2',
        location: 'SÂN VẬN ĐỘNG QUỐC GIA MỸ ĐÌNH',
        date: '11/10/2025',
        time: '18:30-21:30',
        image: EVENT_IMAGES.IMAGE_1,
        rank: 1,
        price: 800000,
        address: 'Sân vận động Quốc gia Mỹ Đình, Hà Nội',
        description: 'Concert đặc biệt của EM XINH với những bản hit đình đám. Chương trình sẽ mang đến những màn trình diễn ấn tượng và không gian giải trí tuyệt vời.',
        organizer: 'EM XINH Entertainment',
        category: 'Nhạc sống',
        sponsors: ['Vie ON', 'Vie CHANNEL by DatVietVAC', 'NHÀ TÀI TRỢ KIM CƯƠNG TPBank', 'NHÀ TÀI TRỢ BẠC DOJI']
      },
      {
        id: 202,
        title: 'WATERBOMB 2025',
        subtitle: 'HO CHI MINH',
        location: 'VAN PHUC CITY',
        date: '15.11.-16.11.2025',
        time: '14:00-22:00',
        image: EVENT_IMAGES.IMAGE_2,
        rank: 2,
        price: 500000,
        address: 'Van Phuc City, Quận 7, TP.HCM',
        description: 'Lễ hội âm nhạc điện tử lớn nhất Việt Nam với sự tham gia của các DJ quốc tế. Không gian mở rộng với nhiều sân khấu và hoạt động giải trí đa dạng.',
        organizer: 'WATERBOMB Vietnam',
        category: 'Nhạc sống',
        sponsors: ['EDM Vietnam', 'Electronic Music', 'Festival Organizer']
      },
      {
        id: 203,
        title: 'BẢO TÀNG CỦA NUỐI TIẾC',
        subtitle: 'PRIVATE SHOW',
        location: '1900 Le Théâtre',
        date: '03.10.2025',
        time: '20:00-22:00',
        image: EVENT_IMAGES.IMAGE_3,
        rank: 3,
        price: 350000,
        address: 'Số 1900 Đường Lê Duẩn, Quận 1, TP.HCM',
        description: 'Show riêng tư đặc biệt với những tiết mục nghệ thuật độc đáo. Không gian ấm cúng và gần gũi cho khán giả yêu nghệ thuật.',
        organizer: '1900 Le Théâtre',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Private Theater', 'Art Foundation', 'Cultural Center']
      },
      {
        id: 204,
        title: 'MB VIETNAM CUP 2025',
        subtitle: 'PPA TOUR ASIA',
        location: 'Hà Nội',
        date: '2025',
        time: '09:00-18:00',
        image: EVENT_IMAGES.IMAGE_4,
        rank: 4,
        price: 200000,
        address: 'Sân vận động Quốc gia Mỹ Đình, Hà Nội',
        description: 'Giải đấu thể thao chuyên nghiệp với sự tham gia của các vận động viên hàng đầu châu Á. Sự kiện thể thao đầy kịch tính và hấp dẫn.',
        organizer: 'MB Bank',
        category: 'Thể thao',
        sponsors: ['MB Bank', 'Asian Sports Federation', 'Vietnam Sports']
      }
    ];

    // Mock data cho Dành cho bạn
    const mockForYouEvents = [
      {
        id: 301,
        title: '[FLOWER 1969\'s] MID AUTUMN - GLASS PAPER LANTERN - TRẢI NGHIỆM LÀM LỒNG ĐÈN GIẤY',
        price: '252.000₫',
        date: '21 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
        time: '14:00-17:00',
        location: 'FLOWER 1969\'s Studio',
        address: 'Số 1969 Đường Nguyễn Văn Cừ, Quận 5, TP.HCM',
        description: 'Workshop đặc biệt nhân dịp Trung thu với việc làm lồng đèn giấy truyền thống. Không gian sáng tạo và gần gũi cho cả gia đình.',
        organizer: 'FLOWER 1969\'s',
        category: 'Khác',
        sponsors: ['Traditional Arts', 'Craft Workshop', 'Cultural Center']
      },
      {
        id: 302,
        title: '[FLOWER 1969\'s] ROLLERBALL PERFUME WORKSHOP - TRẢI NGHIỆM LÀM NƯỚC HOA',
        price: '279.000₫',
        date: '20 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
        time: '14:00-17:00',
        location: 'FLOWER 1969\'s Studio',
        address: 'Số 1969 Đường Nguyễn Văn Cừ, Quận 5, TP.HCM',
        description: 'Workshop làm nước hoa độc đáo với sự hướng dẫn của chuyên gia. Tạo ra mùi hương riêng cho bản thân.',
        organizer: 'FLOWER 1969\'s',
        category: 'Khác',
        sponsors: ['Perfume Workshop', 'Craft Studio', 'Creative Arts']
      },
      {
        id: 303,
        title: 'SÂN KHẤU BAN MAI - KỊCH THIẾU NHI: TRĂNG ƠI TRĂNG À',
        price: '190.000₫',
        date: '28 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
        time: '19:30-21:00',
        location: 'Sân khấu Ban Mai',
        address: 'Số 123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
        description: 'Vở kịch thiếu nhi đặc sắc với những câu chuyện cổ tích được dàn dựng công phu. Không gian vui nhộn và giáo dục cho trẻ em.',
        organizer: 'Sân khấu Ban Mai',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Children Theater', 'Educational Arts', 'Family Entertainment']
      },
      {
        id: 304,
        title: 'SKNT TRƯƠNG HÙNG MINH: NHÀ XÁC',
        price: '250.000₫',
        date: '27 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
        time: '20:00-22:00',
        location: 'Sân khấu Trương Hùng Minh',
        address: 'Số 456 Đường Lê Lợi, Quận 1, TP.HCM',
        description: 'Vở kịch tâm lý kinh dị với diễn xuất xuất sắc của dàn diễn viên. Câu chuyện hấp dẫn và đầy bất ngờ.',
        organizer: 'Sân khấu Trương Hùng Minh',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Psychological Theater', 'Drama Group', 'Art Company']
      }
    ];

    // Mock data cho Cuối tuần này
    const mockWeekendEvents = [
      {
        id: 401,
        title: 'SÂN KHẤU THIÊN ĐĂNG: XÓM VỊT TRỜI',
        price: '330.000₫',
        date: '19 tháng 09, 2025',
        location: 'Sân khấu Thiên Đăng',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
        time: '20:00-22:00',
        address: 'Số 55/104 Trần Khánh Dư, Quận 1, TP.HCM',
        description: 'Vở kịch hài đặc sắc với những tình huống hài hước và cảm động. Câu chuyện về cuộc sống thường nhật được dàn dựng công phu.',
        organizer: 'Sân khấu Thiên Đăng',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Comedy Theater', 'Entertainment Group', 'Cultural Center'],
        status: 'happened'
      },
      {
        id: 402,
        title: '[DÉ GARDEN] Terrarium Workshop',
        price: '280.000₫',
        date: '20 tháng 09, 2025',
        location: '55/104 Trần Khánh Dư Tân Định, Quận 1 HCMC',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
        time: '14:00-17:00',
        address: 'Số 55/104 Trần Khánh Dư, Quận 1, TP.HCM',
        description: 'Workshop làm terrarium mini với sự hướng dẫn của chuyên gia. Tạo ra khu vườn nhỏ xinh trong lọ thủy tinh.',
        organizer: 'DÉ GARDEN',
        category: 'Khác',
        sponsors: ['Garden Workshop', 'Creative Studio', 'Nature Arts']
      },
      {
        id: 403,
        title: '[DÉ GARDEN] Stress Breaker Workshop',
        price: '250.000₫',
        date: '21 tháng 09, 2025',
        location: '55/104 Trần Khánh Dư Tân Định, Quận 1 HCMC',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
        time: '15:00-18:00',
        address: 'Số 55/104 Trần Khánh Dư, Quận 1, TP.HCM',
        description: 'Workshop giảm stress thông qua các hoạt động nghệ thuật và thủ công. Không gian thư giãn và sáng tạo.',
        organizer: 'DÉ GARDEN',
        category: 'Khác',
        sponsors: ['Wellness Workshop', 'Stress Relief', 'Creative Therapy']
      },
      {
        id: 404,
        title: 'ART WORKSHOP "BLUSH & BERRIES CHARLOTTE"',
        price: '350.000₫',
        date: '22 tháng 09, 2025',
        location: 'Studio Nghệ thuật',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
        time: '10:00-13:00',
        address: 'Số 789 Đường Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
        description: 'Workshop nghệ thuật làm bánh Charlotte với hương vị blush và berries. Học cách tạo ra những tác phẩm nghệ thuật ẩm thực.',
        organizer: 'Studio Nghệ thuật',
        category: 'Khác',
        sponsors: ['Culinary Arts', 'Baking Workshop', 'Creative Cooking']
      }
    ];

    // Mock data cho LiveMusic - Sửa ID để tránh trùng lặp
    const mockLiveMusicEvents = [
      {
        id: 501,
        title: '[CAT&MOUSE] UnlimiteD Band - Đêm nhạc vượt giới hạn',
        price: 400000,
        date: '21 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
        time: '20:00-23:00',
        location: 'CAT&MOUSE Bar',
        address: 'Số 123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
        description: 'Đêm nhạc đặc biệt với sự tham gia của UnlimiteD Band. Những bản nhạc rock và pop đầy năng lượng sẽ mang đến không gian giải trí tuyệt vời.',
        organizer: 'CAT&MOUSE Bar',
        category: 'Nhạc sống',
        sponsors: ['Live Music Bar', 'Rock Music', 'Entertainment Venue']
      },
      {
        id: 502,
        title: 'The "Traditional Water Puppet Show" - Múa rối nước',
        price: 330000,
        date: '20 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
        time: '19:30-21:00',
        location: 'Nhà hát Múa rối nước',
        address: 'Số 55B Đường Nguyễn Thị Minh Khai, Quận 1, TP.HCM',
        description: 'Chương trình múa rối nước truyền thống với những câu chuyện dân gian đặc sắc. Nghệ thuật truyền thống Việt Nam được trình diễn một cách chuyên nghiệp.',
        organizer: 'Nhà hát Múa rối nước',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Traditional Arts', 'Cultural Heritage', 'Vietnamese Culture']
      },
      {
        id: 503,
        title: '[CAT&MOUSE] Ca sĩ Phạm Anh Khoa - Mở màn tháng 10 cuồng nhiệt',
        price: 300000,
        date: '02 tháng 10, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
        time: '20:30-22:30',
        location: 'CAT&MOUSE Bar',
        address: 'Số 123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
        description: 'Đêm nhạc đặc biệt với sự tham gia của ca sĩ Phạm Anh Khoa. Những bản nhạc pop và ballad đầy cảm xúc sẽ chạm đến trái tim khán giả.',
        organizer: 'CAT&MOUSE Bar',
        category: 'Nhạc sống',
        sponsors: ['Live Music Bar', 'Pop Music', 'Singer Performance']
      },
      {
        id: 504,
        title: 'The Wandering Rose | Chàng 3 | 27/09',
        price: 1000000,
        date: '27 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
        time: '21:00-23:00',
        location: 'The Wandering Rose Theater',
        address: 'Số 456 Đường Lê Lợi, Quận 1, TP.HCM',
        description: 'Vở kịch đặc biệt "Chàng 3" với diễn xuất xuất sắc của dàn diễn viên. Câu chuyện tình yêu và cuộc sống đầy cảm động.',
        organizer: 'The Wandering Rose Theater',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Theater Group', 'Drama Company', 'Art Foundation']
      }
    ];

    // Mock data cho Sân khấu & Nghệ thuật - Sửa ID để tránh trùng lặp
    const mockStageArtsEvents = [
      {
        id: 601,
        title: 'SÂN KHẤU THIÊN ĐĂNG : DUYÊN THỆ',
        price: '330.000₫',
        date: '21 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
        time: '20:00-22:00',
        location: 'Sân khấu Thiên Đăng',
        address: 'Số 55/104 Trần Khánh Dư, Quận 1, TP.HCM',
        description: 'Vở kịch tâm lý đặc sắc với diễn xuất xuất sắc của dàn diễn viên. Câu chuyện về tình yêu và duyên phận được dàn dựng công phu.',
        organizer: 'Sân khấu Thiên Đăng',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Psychological Theater', 'Drama Group', 'Cultural Center']
      },
      {
        id: 602,
        title: 'Sân khấu 5B : Hài kịch tâm lý \'GHEN\'',
        price: '270.000₫',
        date: '20 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
        time: '20:00-22:00',
        location: 'Sân khấu 5B',
        address: 'Số 5B Võ Văn Tần, Quận 3, TP.HCM',
        description: 'Vở hài kịch tâm lý hấp dẫn với những tình huống hài hước và cảm động. Câu chuyện về tình yêu và sự ghen tuông được dàn dựng tinh tế.',
        organizer: 'Sân khấu 5B',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Comedy Theater', 'Psychological Drama', 'Entertainment Group']
      },
      {
        id: 603,
        title: '[Nhà hát Thanh Niên] Hài Kịch: Tung Hoành Pattaya',
        price: '250.000₫',
        date: '21 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
        time: '20:00-22:00',
        location: 'Nhà hát Thanh Niên',
        address: 'Số 4 Phạm Ngũ Lão, Quận 1, TP.HCM',
        description: 'Vở hài kịch đặc sắc với những tình huống hài hước và cảm động. Câu chuyện về cuộc sống và tình yêu được dàn dựng công phu.',
        organizer: 'Nhà hát Thanh Niên',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Youth Theater', 'Comedy Group', 'Cultural Center']
      },
      {
        id: 604,
        title: 'SKNT TRƯỜNG HÙNG MINH : RỒI 30 NĂM SAU',
        price: '250.000₫',
        date: '21 tháng 09, 2025',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
        time: '20:00-22:00',
        location: 'Sân khấu Trương Hùng Minh',
        address: 'Số 456 Đường Lê Lợi, Quận 1, TP.HCM',
        description: 'Vở kịch tâm lý đặc sắc với diễn xuất xuất sắc của dàn diễn viên. Câu chuyện về thời gian và ký ức được dàn dựng công phu.',
        organizer: 'Sân khấu Trương Hùng Minh',
        category: 'Sân khấu & Nghệ thuật',
        sponsors: ['Psychological Theater', 'Drama Company', 'Art Foundation']
      }
    ];

    // Mock data cho Thể loại khác
    const mockOtherCategoriesEvents = [
      {
        id: 701,
        title: 'Grand Diwali Celebration at Benaras Sutra',
        price: '567.000₫',
        date: '18 tháng 10, 2025',
        image: EVENT_IMAGES.IMAGE_1,
        time: '18:00-22:00',
        location: 'Benaras Sutra Restaurant',
        address: 'Số 123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
        description: 'Lễ hội Diwali đặc biệt với ẩm thực Ấn Độ truyền thống và các hoạt động văn hóa. Không gian ấm cúng và gần gũi cho cả gia đình.',
        organizer: 'Benaras Sutra Restaurant',
        category: 'Khác',
        sponsors: ['Indian Culture', 'Traditional Food', 'Cultural Festival']
      },
      {
        id: 702,
        title: '[WORKSHOP] KẸP TÓC TIỂU THƠ',
        price: '185.000₫',
        date: '25 tháng 09, 2025',
        image: EVENT_IMAGES.IMAGE_2,
        time: '14:00-17:00',
        location: 'Studio Làm đẹp',
        address: 'Số 456 Đường Lê Lợi, Quận 1, TP.HCM',
        description: 'Workshop làm đẹp với kỹ thuật kẹp tóc tiểu thơ. Học cách tạo ra những kiểu tóc đẹp và thanh lịch.',
        organizer: 'Studio Làm đẹp',
        category: 'Khác',
        sponsors: ['Beauty Workshop', 'Hair Styling', 'Fashion Arts']
      },
      {
        id: 703,
        title: 'DOANH NGHIỆP BỨT PHÁ 2025 - ĐỔI MỚI - THÍCH ỨNG - TĂNG TRƯỞNG',
        price: '0₫',
        date: '25 tháng 09, 2025',
        image: EVENT_IMAGES.IMAGE_3,
        time: '08:00-17:00',
        location: 'Trung tâm Hội nghị Quốc gia',
        address: 'Số 1 Đường Thăng Long, Quận Nam Từ Liêm, Hà Nội',
        description: 'Hội thảo doanh nghiệp với sự tham gia của các chuyên gia hàng đầu. Chia sẻ kinh nghiệm và chiến lược phát triển doanh nghiệp.',
        organizer: 'Business Development Center',
        category: 'Khác',
        sponsors: ['Business Development', 'Corporate Training', 'Growth Strategy']
      },
      {
        id: 704,
        title: 'HCM Networking & Pitching: The 1-minute Pitch for Retail and F&B',
        price: '300.000₫',
        date: '25 tháng 09, 2025',
        image: EVENT_IMAGES.IMAGE_4,
        time: '18:00-21:00',
        location: 'Trung tâm Khởi nghiệp',
        address: 'Số 789 Đường Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
        description: 'Sự kiện networking và pitching dành cho lĩnh vực bán lẻ và F&B. Cơ hội kết nối và học hỏi từ các chuyên gia trong ngành.',
        organizer: 'Startup Center',
        category: 'Khác',
        sponsors: ['Networking Event', 'Pitching Competition', 'Business Development']
      }
    ];

    // Mock data cho Điểm đến thú vị - sử dụng cùng ảnh với SpecialEvents
    const mockInterestingDestinations = [
      {
        id: 801,
        name: 'Tp. Hồ Chí Minh',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_1
      },
      {
        id: 802,
        name: 'Hà Nội',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_2
      },
      {
        id: 803,
        name: 'Đà Lạt',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_3
      },
      {
        id: 804,
        name: 'Vị trí khác',
        image: SPECIAL_EVENT_IMAGES.SPECIAL_4
      }
    ];

    setTimeout(() => {
      setFeaturedEvents(mockEvents);
      setSpecialEvents(mockSpecialEvents);
      setTrendingEvents(mockTrendingEvents);
      setForYouEvents(mockForYouEvents);
      setWeekendEvents(mockWeekendEvents);
      setLiveMusicEvents(mockLiveMusicEvents);
      setStageArtsEvents(mockStageArtsEvents);
      setOtherCategoriesEvents(mockOtherCategoriesEvents);
      setInterestingDestinations(mockInterestingDestinations);
      setLoading(false);
    }, 1000);
  }, []);

  const handleEventClick = (event) => {
    console.log('Event clicked:', event);
    // Navigate to event detail page với dữ liệu sự kiện
    window.location.href = `/event/${event.id}`;
  };

  const handleRerouteClick = () => {
    console.log('Reroute to search page');
    // Navigate to all events page
    window.location.href = '/search';
  };

  const handleDestinationClick = (destination) => {
    console.log('Destination clicked:', destination);
    // Navigate to destination page
  };

  return (
    <div className="home-container">
      <div className="home-content">
        {/* Main Event Slider */}
        <div className="main-slider-section">
          <EventSlider
            events={featuredEvents}
            onEventClick={handleEventClick}
            loading={loading}
          />
        </div>

        {/* Special Events */}
        <SpecialEvents
          events={specialEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* Trending Events */}
        <TrendingEvents
          events={trendingEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* For You */}
        <ForYou
          events={forYouEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* This Weekend */}
        <ThisWeekend
          events={weekendEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* Live Music */}
        <LiveMusic
          events={liveMusicEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* Stage Arts */}
        <StageArts
          events={stageArtsEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* Other Categories */}
        <OtherCategories
          events={otherCategoriesEvents}
          onEventClick={handleEventClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />

        {/* Interesting Destinations */}
        <InterestingDestinations
          destinations={interestingDestinations}
          onDestinationClick={handleDestinationClick}
          onRerouteClick={handleRerouteClick}
          loading={loading}
        />
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  );
}

export default Home;