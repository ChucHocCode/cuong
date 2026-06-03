# 🚗 Hệ Thống Quản Lý Bãi Xe Thông Minh

Hệ thống web-based quản lý bãi đỗ xe tự động, tích hợp AI nhận diện biển số (LPR).

## 📋 Công nghệ sử dụng

| Thành phần | Công nghệ |
|:---|:---|
| Backend | Java 17 + Spring Boot 3.2 |
| Frontend | ReactJS 18 + Vite + Tailwind CSS |
| Database | MySQL 8.0 |
| AI Service | Python 3.11 + FastAPI + EasyOCR |
| Triển khai | Docker + Docker Compose |

## 🔧 Yêu cầu cài đặt

### Không dùng Docker:
- Java 17+
- Maven 3.9+
- Node.js 18+
- Python 3.11+
- MySQL 8.0

### Dùng Docker (khuyến nghị):
- Docker Desktop

## 🚀 Hướng dẫn cài đặt

### Cách 1: Docker Compose (Nhanh nhất)

```bash
# Clone/tải dự án về
cd parking-management-system

# Khởi động tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng hệ thống
docker-compose down
```

Truy cập: http://localhost:3000

---

### Cách 2: Cài đặt thủ công

#### Bước 1: Chuẩn bị Database

```bash
# Đăng nhập MySQL
mysql -u root -p

# Tạo database và dữ liệu mẫu
source database/schema.sql
source database/seed_data.sql
```

#### Bước 2: Chạy Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
# Backend chạy tại: http://localhost:8080
# Swagger UI: http://localhost:8080/swagger-ui.html
```

#### Bước 3: Chạy Frontend (React)

```bash
cd frontend
npm install
npm run dev
# Frontend chạy tại: http://localhost:5173
```

#### Bước 4: Chạy AI Service (Python)

```bash
cd ai-service
cp .env.example .env
pip install -r requirements.txt
python main.py
# AI Service chạy tại: http://localhost:5000
```

## 👤 Tài khoản mặc định

| Tài khoản | Mật khẩu | Vai trò |
|:---|:---|:---|
| `admin` | `Admin@123` | Quản trị viên |
| `nhanvien1` | `Staff@123` | Nhân viên |
| `nhanvien2` | `Staff@123` | Nhân viên |

## 📱 Các trang giao diện

| Trang | URL | Đối tượng |
|:---|:---|:---|
| Đăng nhập | `/login` | Tất cả |
| Bốt điều khiển | `/staff/dashboard` | Nhân viên + Admin |
| Lịch sử giao dịch | `/staff/history` | Nhân viên + Admin |
| Tổng quan | `/admin/dashboard` | Admin |
| Quản lý nhân viên | `/admin/employees` | Admin |
| Vé & Giá cước | `/admin/pricing` | Admin |
| Báo cáo | `/admin/reports` | Admin |
| Nhật ký hệ thống | `/admin/logs` | Admin |
| Hồ sơ cá nhân | `/profile` | Tất cả |

## ⌨️ Phím tắt

| Phím | Chức năng |
|:---|:---|
| `F1` | Focus vào form xe VÀO |
| `F2` | Focus vào form xe RA |
| `Enter` | Tìm kiếm (ô tìm biển số) |

## 🔌 API Endpoints

Base URL: `http://localhost:8080`

| Method | Endpoint | Mô tả |
|:---|:---|:---|
| POST | `/api/auth/login` | Đăng nhập |
| GET | `/api/dashboard/stats` | Thống kê tổng quan |
| POST | `/api/parking/entry` | Xe vào bãi |
| POST | `/api/parking/exit` | Xe ra bãi |
| GET | `/api/parking/sessions` | Danh sách phiên đỗ |
| GET | `/api/users` | Danh sách nhân viên |
| POST | `/api/users` | Tạo nhân viên |
| GET | `/api/pricing` | Bảng giá |
| PUT | `/api/pricing/{id}` | Cập nhật giá |
| GET | `/api/reports/revenue` | Báo cáo doanh thu |
| GET | `/api/reports/export/excel` | Xuất Excel |
| GET | `/api/audit-logs` | Nhật ký thao tác |

Xem đầy đủ tại: http://localhost:8080/swagger-ui.html

## 💰 Logic tính phí

- **Ban ngày (6:00 - 22:00):** Áp dụng giá ban ngày
- **Ban đêm (22:00 - 6:00):** Áp dụng giá ban đêm  
- **Tối thiểu:** 1 giờ
- **Mặc định:** Ô tô ngày 5.000đ/giờ, đêm 7.000đ/giờ | Xe máy ngày 2.000đ/giờ, đêm 3.000đ/giờ

## 📁 Cấu trúc thư mục

```
parking-management-system/
├── backend/                 # Spring Boot API
│   ├── src/main/java/com/parking/
│   │   ├── config/          # Security, CORS, Exception Handler
│   │   ├── controller/      # REST Controllers
│   │   ├── dto/             # Request/Response DTOs
│   │   ├── entity/          # JPA Entities
│   │   ├── enums/           # Enumerations
│   │   ├── repository/      # Spring Data repositories
│   │   ├── security/        # JWT, UserDetails
│   │   └── service/         # Business logic
│   └── pom.xml
├── frontend/                # ReactJS SPA
│   └── src/
│       ├── components/      # Sidebar, Layout, ProtectedRoute
│       ├── context/         # AuthContext
│       ├── hooks/           # useKeyboard
│       ├── pages/           # staff/ + admin/
│       ├── services/        # Axios API client
│       └── utils/           # Formatters
├── ai-service/              # Python FastAPI LPR
│   └── services/            # lpr_service, image_service
├── database/
│   ├── schema.sql           # DDL
│   └── seed_data.sql        # Dữ liệu mẫu
└── docker-compose.yml
```

## 🗺️ Lộ trình phát triển

### Giai đoạn 1 (Hiện tại) ✅
- Quản lý CRUD cơ bản
- Tính phí tự động
- Báo cáo và xuất Excel
- Phân quyền RBAC
- Nhật ký thao tác

### Giai đoạn 2 (Tiếp theo)
- Tích hợp camera thật (RTSP stream)
- Nhận diện biển số với YOLO model
- Tích hợp Barrier/Boom Gate
- Đọc thẻ RFID
- Thông báo real-time (WebSocket)
- App mobile cho nhân viên
"# cuong" 
