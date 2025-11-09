# ✅ ĐÃ HOÀN THÀNH - Admin API Integration

## 🎯 Những Gì Đã Làm

### 1. **Tạo Admin Service** (`Web/src/services/adminService.js`)

**Event Management:**
- ✅ `getAllEvents(page, size)` - GET /api/events
- ✅ `createEvent(eventData, imageFile)` - POST /api/events (multipart)
- ✅ `updateEvent(eventId, eventData)` - PUT /api/events/{eventId}
- ✅ `deleteEvent(eventId)` - DELETE /api/events/{eventId}
- ✅ `addEventImages(eventId, imageFiles)` - POST /api/events/{eventId}/images

**Category & Venue:**
- ✅ `getCategories()` - GET /api/events/categories
- ✅ `createCategory(data)` - POST /api/events/categories
- ✅ `getVenues()` - GET /api/events/venues
- ✅ `createVenue(data)` - POST /api/events/venues

**Session:**
- ✅ `createSession(eventId, data)` - POST /api/events/{eventId}/sessions
- ✅ `getSession(sessionId)` - GET /api/events/sessions/{sessionId}

**User Management:**
- ✅ `getAllUsers()` - GET /api/users/getUsers
- ✅ `searchUsers(term, page, size)` - GET /api/users/search?searchTerm=...
- ✅ `getUsersPaginated(page, size)` - GET /api/users/getUsersPaginated

---

### 2. **Update EventManagement.jsx** - GỌI API THỰC

**Đã làm:**
```javascript
// ✅ Import API functions
import { getAllEvents, deleteEvent } from "../../services/adminService";

// ✅ State management
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [currentPage, setCurrentPage] = useState(0);
const [totalPages, setTotalPages] = useState(0);
const [totalElements, setTotalElements] = useState(0);

// ✅ Fetch events từ API khi component mount
useEffect(() => {
  const fetchEvents = async () => {
    const response = await getAllEvents(currentPage, pageSize);
    setEvents(response.events);
    setTotalPages(response.totalPages);
    setTotalElements(response.totalElements);
  };
  fetchEvents();
}, [currentPage]);

// ✅ Delete event qua API
const handleDeleteEvent = async (eventId) => {
  await deleteEvent(eventId);
  // Refresh list
  const response = await getAllEvents(currentPage, pageSize);
  setEvents(response.events);
};

// ✅ Loading UI
{loading && <Loader2 className="animate-spin" />}

// ✅ Error UI với fallback to mock data
{error && <AlertCircle />}

// ✅ Pagination
{totalPages > 1 && (
  <div>Trang {currentPage + 1} / {totalPages}</div>
)}
```

**API được gọi:**
- ✅ GET /api/events?page=0&size=20 (khi vào trang)
- ✅ DELETE /api/events/{eventId} (khi xóa)
- ✅ Fallback to mock data nếu API lỗi

---

### 3. **Update UserManagement.jsx** - GỌI API THỰC

**Đã làm:**
```javascript
// ✅ Import API functions
import { getAllUsers, searchUsers } from "../../services/adminService";

// ✅ State management
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

// ✅ Fetch users từ API
useEffect(() => {
  const fetchUsers = async () => {
    if (searchTerm) {
      // Search với API
      const response = await searchUsers(searchTerm, 0, 100);
      setUsers(response.users);
    } else {
      // Get all
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    }
  };
  fetchUsers();
}, [searchTerm]);

// ✅ Loading UI
{loading && <Loader2 />}

// ✅ Error UI
{error && <AlertCircle />}
```

**API được gọi:**
- ✅ GET /api/users/getUsers (khi vào trang)
- ✅ GET /api/users/search?searchTerm=... (khi search)
- ✅ Fallback to mock data nếu API lỗi

---

### 4. **Update constants.js** - Thêm Admin Endpoints

```javascript
// Event Management
EVENT_CREATE: "/events",
EVENT_UPDATE: (id) => `/events/${id}`,
EVENT_DELETE: (id) => `/events/${id}`,
EVENT_ADD_IMAGES: (eventId) => `/events/${eventId}/images`,
EVENT_CATEGORIES: "/events/categories",
EVENT_VENUES: "/events/venues",
EVENT_SESSIONS: (eventId) => `/events/${eventId}/sessions`,
EVENT_SESSION_DETAIL: (sessionId) => `/events/sessions/${sessionId}`,

// User Management
USERS: {
  SEARCH: "/users/search",
  GET_ALL: "/users/getUsers",
  GET_PAGINATED: "/users/getUsersPaginated",
  // ... existing endpoints
}
```

---

## 📊 Tóm Tắt API Đang Được Gọi

### EventManagement Page:
1. **Khi vào trang:**
   ```
   GET http://localhost:8000/api/events?page=0&size=20
   ```

2. **Khi xóa event:**
   ```
   DELETE http://localhost:8000/api/events/{eventId}
   ```

3. **Sau khi xóa:**
   ```
   GET http://localhost:8000/api/events?page=0&size=20  (refresh)
   ```

### UserManagement Page:
1. **Khi vào trang (không search):**
   ```
   GET http://localhost:8000/api/users/getUsers
   ```

2. **Khi search:**
   ```
   GET http://localhost:8000/api/users/search?searchTerm=abc&page=0&size=100
   ```

---

## 🚀 Cách Test

### 1. Start Backend Services
```bash
cd /Volumes/NTFS/Coding/java/Ticketify
docker-compose up -d
# Đợi ~30s để services khởi động
```

### 2. Check Eureka
```
http://localhost:8761
```
Phải thấy tất cả services đã registered:
- USER-SERVICE
- EVENT-SERVICE
- TICKET-SERVICE
- PAYMENT-SERVICE
- ORDER-SERVICE
- NOTIFICATION-SERVICE

### 3. Start Frontend
```bash
cd Web
npm run dev
```

### 4. Login với Admin Account
```
Email: lequanghuy26012005@gmail.com
Password: huy123
```

### 5. Test Admin Pages

**Events Page:**
```
http://localhost:5173/admin/events
```
- Phải thấy spinner "Đang tải sự kiện..."
- Sau đó hiển thị events từ API
- Nếu backend chưa có data → hiển thị mock data + error banner
- Click "Xóa" → gọi DELETE API

**Users Page:**
```
http://localhost:5173/admin/users
```
- Phải thấy spinner "Đang tải người dùng..."
- Sau đó hiển thị users từ API
- Search → gọi API /users/search
- Nếu backend chưa có data → hiển thị mock data + error banner

---

## 🔍 Debug API Calls

### Mở Browser Console
```
F12 → Console tab
```

**Bạn sẽ thấy:**
```
[API] Request to: /events?page=0&size=20
[API] Token exists: true
[API] Token length: 234

[API] Request to: /users/getUsers
[API] Token exists: true
```

### Check Network Tab
```
F12 → Network tab → Filter: Fetch/XHR
```

Bạn sẽ thấy các requests:
- `GET /api/events?page=0&size=20`
- `GET /api/users/getUsers`
- `DELETE /api/events/EVEN001`

---

## ⚠️ Lưu Ý

### Nếu API Trả Về 404 (Not Found)
- Backend chưa có dữ liệu
- Web sẽ hiển thị mock data
- Có error banner màu đỏ: "Không thể tải danh sách..."

### Nếu API Trả Về 401 (Unauthorized)
- Token hết hạn hoặc không hợp lệ
- Auto logout và redirect về login

### Nếu API Trả Về 500 (Server Error)
- Backend có lỗi
- Web hiển thị mock data
- Check backend logs: `docker logs user-service-app`

---

## 📁 Files Đã Thay Đổi

### Mới tạo:
- ✅ `Web/src/services/adminService.js` - Tất cả admin API functions

### Đã update:
- ✅ `Web/src/utils/constants.js` - Thêm admin endpoints
- ✅ `Web/src/pages/Admin/EventManagement.jsx` - Gọi API thực
- ✅ `Web/src/pages/Admin/UserManagement.jsx` - Gọi API thực

### Backend (đã sửa Eureka):
- ✅ Tất cả 7 services đã fix Eureka config

---

## ✨ Tính Năng Hoàn Thành

### EventManagement:
- ✅ Hiển thị events từ API
- ✅ Xóa event qua API
- ✅ Loading state
- ✅ Error handling
- ✅ Pagination
- ✅ Fallback to mock data

### UserManagement:
- ✅ Hiển thị users từ API
- ✅ Search users qua API
- ✅ Loading state
- ✅ Error handling
- ✅ Fallback to mock data

---

## 🔜 Tính Năng Chưa Hoàn Thành (Để Sau)

### EventManagement:
- 🔄 Create event (cần form với upload ảnh)
- 🔄 Update event (cần form)

### UserManagement:
- 🔄 Update user role
- 🔄 Delete user
- 🔄 View user detail

---

**Status:** ✅ DONE - Admin đang GỌI API THỰC!  
**Date:** 2025-11-09  
**Ready to test!** 🚀
