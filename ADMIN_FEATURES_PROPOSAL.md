# 📋 Đề Xuất Tính Năng Quản Lý Admin

## ✅ Đã Có Hiện Tại

### 1. **Event Management** (`/admin/events`)
- ✅ Xem danh sách events (GET /api/events)
- ✅ Tạo event mới (POST /api/events) - Form đã match API
- ✅ Xóa event (DELETE /api/events/{id})
- ❌ **Cập nhật event** (PUT /api/events/{id}) - **CHƯA CÓ**
- ✅ Thêm ảnh cho event (POST /api/events/{eventId}/images)

### 2. **User Management** (`/admin/users`)
- ✅ Xem danh sách users (GET /api/users/getUsers)
- ✅ Tìm kiếm users (GET /api/users/search)
- ✅ Xem chi tiết user (GET /api/users/getUserById/{userId})
- ❌ **Cập nhật user** (PUT /api/users/updateUser/{userId}) - **CHƯA CÓ**
- ❌ **Xóa user** - **CHƯA CÓ API**

---

## 🆕 Cần Thêm Cho Admin

### 1. **Category Management** (`/admin/categories`)
**APIs có sẵn:**
- ✅ GET /api/events/categories - Lấy danh sách
- ✅ POST /api/events/categories - Tạo mới
- ❌ PUT /api/events/categories/{id} - Cập nhật (cần check backend)
- ❌ DELETE /api/events/categories/{id} - Xóa (cần check backend)

**Tính năng:**
- [ ] Danh sách categories với pagination
- [ ] Tạo category mới (name, description, isActive)
- [ ] Sửa category
- [ ] Xóa category (nếu có API)
- [ ] Toggle active/inactive

---

### 2. **Venue Management** (`/admin/venues`)
**APIs có sẵn:**
- ✅ GET /api/events/venues - Lấy danh sách
- ✅ POST /api/events/venues - Tạo mới
- ❌ PUT /api/events/venues/{id} - Cập nhật (cần check backend)
- ❌ DELETE /api/events/venues/{id} - Xóa (cần check backend)

**Tính năng:**
- [ ] Danh sách venues với pagination
- [ ] Tạo venue mới (name, address, capacity, description)
- [ ] Sửa venue
- [ ] Xóa venue (nếu có API)

---

### 3. **Session Management** (`/admin/sessions`)
**APIs có sẵn:**
- ✅ POST /api/events/{eventId}/sessions - Tạo session
- ✅ GET /api/events/sessions/{sessionId} - Lấy session
- ❌ GET /api/events/{eventId}/sessions - Lấy tất cả sessions của event (cần check)
- ❌ PUT /api/events/sessions/{sessionId} - Cập nhật (cần check backend)
- ❌ DELETE /api/events/sessions/{sessionId} - Xóa (cần check backend)

**Tính năng:**
- [ ] Danh sách sessions (theo event hoặc tất cả)
- [ ] Tạo session mới cho event
- [ ] Sửa session (sessionName, startDatetime, endDatetime, saleStartDatetime, saleEndDatetime)
- [ ] Xóa session (nếu có API)

---

### 4. **Ticket Type Management** (`/admin/ticket-types`)
**APIs có sẵn:**
- ✅ POST /api/ticket-types - Tạo ticket type
- ✅ PUT /api/ticket-types/{ticketTypeId} - Cập nhật
- ✅ PATCH /api/ticket-types/{ticketTypeId}/quantity - Điều chỉnh số lượng
- ✅ GET /api/ticket-types/{ticketTypeId} - Lấy chi tiết
- ✅ GET /api/ticket-types/event/{eventId} - Lấy theo event
- ✅ GET /api/ticket-types/session/{sessionId} - Lấy theo session
- ✅ DELETE /api/ticket-types/{ticketTypeId} - Xóa

**Tính năng:**
- [ ] Danh sách ticket types (có thể filter theo event/session)
- [ ] Tạo ticket type mới (name, price, quantity, description, eventId, sessionId)
- [ ] Sửa ticket type
- [ ] Điều chỉnh số lượng (quantity)
- [ ] Xóa ticket type

---

### 5. **Order Management** (`/admin/orders`)
**APIs có sẵn:**
- ✅ POST /api/orders - Tạo order
- ❌ GET /api/orders - Lấy danh sách orders (cần check backend)
- ❌ GET /api/orders/{orderId} - Lấy chi tiết order (có trong Postman nhưng chưa rõ endpoint)
- ❌ PUT /api/orders/{orderId} - Cập nhật order (cần check backend)
- ❌ DELETE /api/orders/{orderId} - Hủy order (cần check backend)

**Tính năng:**
- [ ] Danh sách orders với pagination
- [ ] Xem chi tiết order
- [ ] Filter theo status, user, event
- [ ] Hủy order (nếu có API)
- [ ] Thống kê orders (theo ngày, tháng, event)

---

### 6. **Reservation Management** (`/admin/reservations`)
**APIs có sẵn:**
- ✅ POST /api/reservations - Tạo reservation
- ✅ GET /api/reservations/{groupId} - Lấy reservation
- ✅ GET /api/reservations/users/{userId}/active - Lấy active reservations của user
- ✅ POST /api/reservations/{groupId}/cancel - Hủy reservation
- ✅ POST /api/reservations/{groupId}/convert - Convert reservation thành order
- ✅ POST /api/reservations/expire - Expire reservations (cron job)

**Tính năng:**
- [ ] Danh sách reservations (active, expired, cancelled)
- [ ] Xem chi tiết reservation
- [ ] Hủy reservation
- [ ] Convert reservation thành order
- [ ] Filter theo user, event, status

---

### 7. **Ticket Management** (`/admin/tickets`)
**APIs có sẵn:**
- ✅ GET /api/tickets/{ticketId} - Lấy chi tiết ticket
- ✅ GET /api/tickets/users/{userId} - Lấy tickets theo user
- ✅ GET /api/tickets/orders/{orderId} - Lấy tickets theo order
- ✅ POST /api/tickets/refund - Hoàn vé
- ✅ GET /api/tickets/{ticketId}/info - Lấy info
- ✅ GET /api/tickets/{ticketId}/qr-code - Lấy QR code
- ✅ POST /api/tickets/{ticketId}/qr-code - Generate QR code

**Tính năng:**
- [ ] Danh sách tickets với pagination
- [ ] Xem chi tiết ticket
- [ ] Hoàn vé (refund)
- [ ] Xem QR code
- [ ] Generate QR code
- [ ] Filter theo user, order, event, status

---

### 8. **Ticket Scan Management** (`/admin/ticket-scans`)
**APIs có sẵn:**
- ✅ POST /api/ticket-scans/ - Scan ticket
- ✅ GET /api/ticket-scans/tickets/{ticketId} - Lịch sử scan của ticket
- ✅ GET /api/ticket-scans/events/{eventId} - Lịch sử scan của event

**Tính năng:**
- [ ] Scan ticket (QR code scanner)
- [ ] Xem lịch sử scan của ticket
- [ ] Xem lịch sử scan của event
- [ ] Thống kê số lượng vé đã scan theo event

---

### 9. **Update User** (Trong UserManagement)
**APIs có sẵn:**
- ✅ PUT /api/users/updateUser/{userId} - Cập nhật user

**Tính năng:**
- [ ] Form sửa user trong UserDetail hoặc modal
- [ ] Cập nhật fullName, email, phone, password

---

### 10. **Update Event** (Trong EventManagement)
**APIs có sẵn:**
- ❌ PUT /api/events/{eventId} - Cập nhật event (cần check backend)

**Tính năng:**
- [ ] Form sửa event (giống form tạo nhưng pre-fill data)
- [ ] Cập nhật title, description, categoryId, venueId, organizerId, status

---

## 📊 Ưu Tiên Triển Khai

### **Priority 1 - Quan Trọng Nhất:**
1. ✅ **Update Event** - Hoàn thiện CRUD Events
2. ✅ **Update User** - Hoàn thiện CRUD Users
3. ✅ **Category Management** - Quản lý danh mục sự kiện
4. ✅ **Venue Management** - Quản lý địa điểm

### **Priority 2 - Quan Trọng:**
5. ✅ **Ticket Type Management** - Quản lý loại vé
6. ✅ **Session Management** - Quản lý session của event
7. ✅ **Order Management** - Quản lý đơn hàng

### **Priority 3 - Hữu Ích:**
8. ✅ **Ticket Management** - Quản lý vé chi tiết
9. ✅ **Reservation Management** - Quản lý đặt chỗ
10. ✅ **Ticket Scan Management** - Quét vé tại sự kiện

---

## 🎯 Kế Hoạch Triển Khai

### **Phase 1: Hoàn Thiện CRUD Cơ Bản**
- [ ] Update Event (PUT /api/events/{id})
- [ ] Update User (PUT /api/users/updateUser/{id})
- [ ] Category Management (CRUD)
- [ ] Venue Management (CRUD)

### **Phase 2: Quản Lý Ticket & Order**
- [ ] Ticket Type Management (CRUD)
- [ ] Session Management (CRUD)
- [ ] Order Management (View, Filter, Cancel)

### **Phase 3: Quản Lý Nâng Cao**
- [ ] Ticket Management (View, Refund, QR)
- [ ] Reservation Management (View, Cancel, Convert)
- [ ] Ticket Scan Management (Scan, History)

---

## 📝 Ghi Chú

1. **Cần kiểm tra backend** xem các API PUT/DELETE có tồn tại không:
   - PUT /api/events/{id}
   - PUT /api/events/categories/{id}
   - DELETE /api/events/categories/{id}
   - PUT /api/events/venues/{id}
   - DELETE /api/events/venues/{id}
   - PUT /api/events/sessions/{sessionId}
   - DELETE /api/events/sessions/{sessionId}
   - GET /api/orders (list)
   - GET /api/orders/{orderId} (detail)

2. **Các API đã có trong adminService.js:**
   - ✅ createCategory
   - ✅ getCategories
   - ✅ createVenue
   - ✅ getVenues
   - ✅ createSession
   - ✅ getSession
   - ✅ createEvent
   - ✅ deleteEvent
   - ✅ getAllUsers
   - ✅ searchUsers

3. **Cần thêm vào adminService.js:**
   - updateEvent
   - updateCategory
   - deleteCategory
   - updateVenue
   - deleteVenue
   - updateSession
   - deleteSession
   - getAllTicketTypes
   - createTicketType
   - updateTicketType
   - deleteTicketType
   - adjustTicketTypeQuantity
   - getAllOrders
   - getOrderDetail
   - getAllReservations
   - cancelReservation
   - convertReservation
   - getAllTickets
   - refundTicket
   - scanTicket
   - getTicketScanHistory

---

**Status:** Ready for implementation ✅

