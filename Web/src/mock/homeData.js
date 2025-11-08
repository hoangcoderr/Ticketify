//Toàn bộ event mock data đều ở trong mockData.js

import { EVENT_IMAGES, SPECIAL_EVENT_IMAGES } from "../utils/constants";

import { MOCK_EVENTS } from "./mockData";

// Mock data cho slider chính
export const mockFeaturedEvents = MOCK_EVENTS.filter(
  (event) => event.featured
).slice(0, 4);

// Mock data cho sự kiện đặc biệt
export const mockSpecialEvents = MOCK_EVENTS.filter(
  (event) => event.category === "nhac-song" || event.category === "san-khau"
).slice(0, 6);

// Mock data cho sự kiện xu hướng
export const mockTrendingEvents = [
  ...MOCK_EVENTS.filter((e) => e.featured),
  ...MOCK_EVENTS.filter((e) => !e.featured),
].slice(0, 6);

// Mock data cho Dành cho bạn - Lấy events theo địa điểm (ưu tiên HCM)
export const mockForYouEvents = MOCK_EVENTS.filter(
  (event) => event.locationCode === "hcm"
);

// Mock data cho Cuối tuần này - Lấy events sắp tới
export const mockWeekendEvents = MOCK_EVENTS.slice(0, 4);

// Mock data cho LiveMusic - Lấy events nhạc sống
export const mockLiveMusicEvents = MOCK_EVENTS.filter(
  (event) => event.category === "nhac-song"
).slice(0, 4);

// Mock data cho Sân khấu & Nghệ thuật - Lấy events sân khấu
export const mockStageArtsEvents = MOCK_EVENTS.filter(
  (event) => event.category === "san-khau"
).slice(0, 4);

export const mockOtherCategoriesEvents = MOCK_EVENTS.filter(
  (event) => event.category === "the-thao" || event.category === "khac"
).slice(0, 4);

export const mockInterestingDestinations = [
  {
    id: 801,
    name: "Tp. Hồ Chí Minh",
    image: SPECIAL_EVENT_IMAGES.SPECIAL_1,
  },
  {
    id: 802,
    name: "Hà Nội",
    image: SPECIAL_EVENT_IMAGES.SPECIAL_2,
  },
  {
    id: 803,
    name: "Đà Lạt",
    image: SPECIAL_EVENT_IMAGES.SPECIAL_3,
  },
  {
    id: 804,
    name: "Vị trí khác",
    image: SPECIAL_EVENT_IMAGES.SPECIAL_4,
  },
];
