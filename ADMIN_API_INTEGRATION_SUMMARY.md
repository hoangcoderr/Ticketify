# 📋 Tóm Tắt Tích Hợp API Admin

## ✅ Đã Hoàn Thành

### 1. **Sửa Eureka Config cho tất cả Services**
- ✅ EventService
- ✅ PaymentService
- ✅ OrderService
- ✅ NotificationService
- ✅ TicketService
- ✅ API Gateway
- ✅ UserService

**Thay đổi:**
- Xóa `eureka.instance.ip-address=127.0.0.1` (gây lỗi trong Docker)
- Đổi `prefer-ip-address=false` và dùng `hostname={service-name}`
- Thêm `EUREKA_INSTANCE_HOSTNAME` vào `docker-compose.yml`

### 2. **Tích Hợp API Search Events**
- ✅ Thêm endpoint `/events/search` vào `constants.js`
- ✅ Thêm `searchEvents()` function vào `eventService.js`
- ✅ Update `Search.jsx` để dùng API thực thay vì mock data
- ✅ Thêm pagination, loading, error handling

### 3. **Chuẩn Bị API cho Admin**

#### **File: `Web/src/services/adminService.js` (MỚI)**

##### **Event Management APIs:**
```javascript
// Lấy tất cả events
getAllEvents(page, size)
// POST /api/events (multipart/form-data)
createEvent(eventData, mainImageFile)
// PUT /api/events/{eventId}
updateEvent(eventId, eventData)
// DELETE /api/events/{eventId}
deleteEvent(eventId)
// POST /api/events/{eventId}/images
addEventImages(eventId, imageFiles)
```

##### **Category Management APIs:**
```javascript
// GET /api/events/categories
getCategories()
// POST /api/events/categories
createCategory(categoryData)
```

##### **Venue Management APIs:**
```javascript
// GET /api/events/venues
getVenues()
// POST /api/events/venues
createVenue(venueData)
```

##### **Session Management APIs:**
```javascript
// POST /api/events/{eventId}/sessions
createSession(eventId, sessionData)
// GET /api/events/sessions/{sessionId}
getSession(sessionId)
```

##### **User Management APIs:**
```javascript
// GET /api/users/getUsers
getAllUsers()
// GET /api/users/search?searchTerm=...&page=...&size=...
searchUsers(searchTerm, page, size)
// GET /api/users/getUsersPaginated?page=...&size=...
getUsersPaginated(page, size)
```

#### **File: `Web/src/utils/constants.js` (CẬP NHẬT)**
Đã thêm các admin endpoints:
- `EVENT_CREATE`, `EVENT_UPDATE`, `EVENT_DELETE`
- `EVENT_ADD_IMAGES`
- `EVENT_CATEGORIES`, `EVENT_VENUES`
- `EVENT_SESSIONS`, `EVENT_SESSION_DETAIL`
- `USERS.SEARCH`, `USERS.GET_ALL`, `USERS.GET_PAGINATED`

---

## 📝 Cần Làm Tiếp (Khi Bạn Quay Lại)

### 1. **Update EventManagement.jsx**
```javascript
// Thay thế ở đầu file:
import { 
  getAllEvents, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  getCategories,
  getVenues 
} from "../../services/adminService";

// Trong useEffect:
useEffect(() => {
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await getAllEvents(currentPage, pageSize);
      setEvents(response.events);
      setTotalPages(response.totalPages);
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  fetchEvents();
}, [currentPage]);

// handleAddEvent:
const handleSaveEvent = async (eventData, imageFile) => {
  try {
    if (editingEvent) {
      await updateEvent(editingEvent.id, eventData);
    } else {
      await createEvent(eventData, imageFile);
    }
    // Refresh list
    fetchEvents();
  } catch (err) {
    alert(err.message);
  }
};

// handleDeleteEvent:
const handleDeleteEvent = async (eventId) => {
  if (confirm("Xác nhận xóa?")) {
    try {
      await deleteEvent(eventId);
      fetchEvents(); // Refresh
    } catch (err) {
      alert(err.message);
    }
  }
};
```

### 2. **Update UserManagement.jsx**
```javascript
// Thay thế ở đầu file:
import { 
  getAllUsers, 
  searchUsers 
} from "../../services/adminService";

// Trong useEffect:
useEffect(() => {
  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      if (searchTerm) {
        const response = await searchUsers(searchTerm, 0, 100);
        setUsers(response.users);
      } else {
        const allUsers = await getAllUsers();
        setUsers(allUsers);
      }
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  fetchUsers();
}, [searchTerm, roleFilter]);
```

### 3. **Update EventFormModal.jsx** (Nếu cần)
- Thêm input để upload `mainImage`
- Thêm dropdown để chọn `categoryId` (fetch từ `getCategories()`)
- Thêm dropdown để chọn `venueId` (fetch từ `getVenues()`)
- Thêm input cho `organizerId`
- Thêm dropdown cho `status` (DRAFT, PUBLISHED, CANCELLED)

---

## 🚀 Rebuild Services

Trước khi test, cần rebuild các services đã sửa Eureka config:

```bash
# Chạy script rebuild
./rebuild-all-services.sh

# Hoặc manual:
docker-compose build event-service payment-service order-service notification-service ticket-service api-gateway
docker-compose up -d

# Đợi ~30 giây cho services đăng ký với Eureka
# Kiểm tra: http://localhost:8761
```

---

## 📚 API Reference từ Postman Collection

### **Event Service**

#### Create Event
```http
POST http://localhost:8000/api/events
Content-Type: multipart/form-data

eventData: {
  "title": "Lễ hội âm nhạc 2025",
  "description": "Sự kiện âm nhạc hoành tráng",
  "categoryId": "CATE001",
  "venueId": "VENU001",
  "organizerId": "ORGA001",
  "confirmationMessage": "Cảm ơn bạn!",
  "status": "DRAFT"
}
mainImage: [file]
```

#### Create Category
```http
POST http://localhost:8081/api/events/categories
Content-Type: application/json

{
  "name": "Hòa nhạc",
  "description": "Các sự kiện hòa nhạc, nhạc sống",
  "isActive": true
}
```

#### Create Session
```http
POST http://localhost:8081/api/events/{eventId}/sessions
Content-Type: application/json

{
  "sessionName": "Buổi Diễn Matinee",
  "startDatetime": "2027-02-17T14:00:00Z",
  "endDatetime": "2027-02-18T17:00:00Z",
  "saleStartDatetime": "2027-01-15T09:00:00Z",
  "saleEndDatetime": "2027-02-17T13:00:00Z"
}
```

### **User Service**

#### Search Users
```http
GET http://localhost:8080/api/users/search?searchTerm=Nguyễn&page=0&size=10
```

#### Get All Users
```http
GET http://localhost:8080/api/users/getUsers
```

---

## 🔍 Testing

### Test Search Events (Public)
```bash
curl "http://localhost:8000/api/events/search?title=concert&page=0&size=20"
```

### Test Admin - Get All Events
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:8000/api/events?page=0&size=20"
```

### Test Admin - Get All Users
```bash
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  "http://localhost:8000/api/users/getUsers"
```

---

## ⚠️ Lưu Ý

1. **Authentication Required**: Tất cả admin APIs cần JWT token (admin role)
2. **FormData for Events**: API tạo event dùng `multipart/form-data` (có upload ảnh)
3. **Error Handling**: Tất cả functions đã có try-catch và error messages tiếng Việt
4. **Fallback**: Nếu API không tồn tại, sẽ fallback về mock data hoặc phương thức khác
5. **CORS**: Đã cấu hình CORS ở API Gateway, không cần config thêm

---

## 📂 Files Đã Thay Đổi

### Backend (Server/)
- ✅ `EventService/src/main/resources/application.properties`
- ✅ `PaymentService/src/main/resources/application.properties`
- ✅ `OrderService/src/main/resources/application.properties`
- ✅ `NotificationService/src/main/resources/application.properties`
- ✅ `TicketService/src/main/resources/application.properties`
- ✅ `api-gateway/src/main/resources/application.properties`
- ✅ `docker-compose.yml`

### Frontend (Web/)
- ✅ `src/utils/constants.js` - Thêm admin endpoints
- ✅ `src/services/eventService.js` - Thêm searchEvents()
- ✅ `src/services/adminService.js` - **MỚI** - Tất cả admin APIs
- ✅ `src/pages/Search/Search.jsx` - Tích hợp API search
- 🔄 `src/pages/Admin/EventManagement.jsx` - **CẦN CẬP NHẬT**
- 🔄 `src/pages/Admin/UserManagement.jsx` - **CẦN CẬP NHẬT**
- 🔄 `src/components/admin/EventFormModal.jsx` - **CẦN CẬP NHẬT** (nếu có)

---

## 🎯 Next Steps

1. ✅ Rebuild các services (đã có script `rebuild-all-services.sh`)
2. 🔄 Update `EventManagement.jsx` để dùng `adminService`
3. 🔄 Update `UserManagement.jsx` để dùng `adminService`
4. 🔄 Update `EventFormModal.jsx` để hỗ trợ upload ảnh và chọn category/venue
5. 🔄 Test tất cả các trang admin

---

**Prepared by:** AI Assistant  
**Date:** 2025-11-09  
**Status:** Ready for implementation ✅

