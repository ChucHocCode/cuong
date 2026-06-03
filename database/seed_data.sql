USE parking_db;

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE parking_sessions;
TRUNCATE TABLE audit_logs;
TRUNCATE TABLE pricing;
TRUNCATE TABLE cards;
TRUNCATE TABLE vehicles;
TRUNCATE TABLE users;

SET FOREIGN_KEY_CHECKS = 1;

-- =============================
-- DỮ LIỆU MẪU - USERS
-- Mật khẩu Admin@123: $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi
-- Mật khẩu Staff@123: $2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQkLiOBHEIJdO6i3.q9jZPW7xKfLyS
-- =============================

INSERT INTO users (username, password, role, full_name, email, phone, active) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', 'ADMIN', 'Quản Trị Viên', 'admin@parking.vn', '0901234567', 1),
('nhanvien1', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQkLiOBHEIJdO6i3.q9jZPW7xKfLyS', 'STAFF', 'Nguyễn Văn An', 'an.nv@parking.vn', '0912345678', 1),
('nhanvien2', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQkLiOBHEIJdO6i3.q9jZPW7xKfLyS', 'STAFF', 'Trần Thị Bình', 'binh.tt@parking.vn', '0923456789', 1),
('nhanvien3', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQkLiOBHEIJdO6i3.q9jZPW7xKfLyS', 'STAFF', 'Lê Minh Cường', 'cuong.lm@parking.vn', '0934567890', 1);

-- Tài khoản khách mẫu (mật khẩu dùng chung hash Staff@123 để demo)
INSERT INTO users (username, password, role, full_name, email, phone, active) VALUES
('khach1', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQkLiOBHEIJdO6i3.q9jZPW7xKfLyS', 'CUSTOMER', 'Nguyễn Khách', 'khach1@parking.vn', '0987654321', 1);

-- =============================
-- DỮ LIỆU MẪU - CARDS (Thẻ xe)
-- =============================
INSERT INTO cards (card_code, status, user_id) VALUES
('CARD001', 'ACTIVE', NULL),
('CARD002', 'ACTIVE', NULL),
('CARD003', 'ACTIVE', NULL),
('CARD004', 'ACTIVE', NULL),
('CARD005', 'ACTIVE', NULL),
('CARD006', 'ACTIVE', NULL),
('CARD007', 'ACTIVE', NULL),
('CARD008', 'LOCKED', NULL),
('CARD009', 'ACTIVE', NULL),
('CARD010', 'ACTIVE', NULL),
('VM001', 'ACTIVE', 2),
('VM002', 'ACTIVE', 3);

-- =============================
-- DỮ LIỆU MẪU - VEHICLES (Phương tiện)
-- =============================
INSERT INTO vehicles (license_plate, vehicle_type, owner_name, phone) VALUES
('51A-12345', 'CAR', 'Nguyễn Văn Hùng', '0901111111'),
('59B-67890', 'MOTORBIKE', 'Trần Thị Mai', '0902222222'),
('30C-11111', 'CAR', 'Lê Văn Đức', '0903333333'),
('43D-22222', 'MOTORBIKE', 'Phạm Thị Lan', '0904444444'),
('51G-33333', 'CAR', 'Hoàng Văn Nam', '0905555555'),
('70H-44444', 'MOTORBIKE', 'Đặng Thị Thu', '0906666666'),
('29A-55555', 'CAR', 'Vũ Minh Tuấn', '0907777777'),
('51K-66666', 'MOTORBIKE', 'Ngô Thị Hoa', '0908888888'),
('43E-77777', 'CAR', 'Bùi Văn Tân', '0909999999'),
('30F-88888', 'MOTORBIKE', 'Dương Thị Yến', '0910000000');

-- =============================
-- DỮ LIỆU MẪU - PARKING_SLOTS
-- =============================
INSERT INTO parking_slots (slot_number, status, reserved_by_user_id, session_id) VALUES
('A-01', 'AVAILABLE', NULL, NULL),
('A-02', 'AVAILABLE', NULL, NULL),
('A-03', 'AVAILABLE', NULL, NULL),
('A-04', 'AVAILABLE', NULL, NULL),
('A-05', 'AVAILABLE', NULL, NULL),
('A-06', 'AVAILABLE', NULL, NULL),
('B-01', 'AVAILABLE', NULL, NULL),
('B-02', 'AVAILABLE', NULL, NULL),
('B-03', 'AVAILABLE', NULL, NULL),
('B-04', 'AVAILABLE', NULL, NULL),
('B-05', 'AVAILABLE', NULL, NULL),
('B-06', 'AVAILABLE', NULL, NULL),
('C-01', 'AVAILABLE', NULL, NULL),
('C-02', 'AVAILABLE', NULL, NULL),
('C-03', 'AVAILABLE', NULL, NULL),
('C-04', 'AVAILABLE', NULL, NULL),
('C-05', 'AVAILABLE', NULL, NULL),
('C-06', 'AVAILABLE', NULL, NULL),
('D-01', 'AVAILABLE', NULL, NULL),
('D-02', 'AVAILABLE', NULL, NULL),
('D-03', 'AVAILABLE', NULL, NULL),
('D-04', 'AVAILABLE', NULL, NULL),
('D-05', 'AVAILABLE', NULL, NULL),
('D-06', 'AVAILABLE', NULL, NULL),
('E-01', 'AVAILABLE', NULL, NULL),
('E-02', 'AVAILABLE', NULL, NULL),
('E-03', 'AVAILABLE', NULL, NULL),
('E-04', 'AVAILABLE', NULL, NULL),
('E-05', 'AVAILABLE', NULL, NULL),
('E-06', 'AVAILABLE', NULL, NULL);

-- =============================
-- DỮ LIỆU MẪU - PRICING (Bảng giá)
-- =============================
INSERT INTO pricing (vehicle_type, rate_per_hour_day, rate_per_hour_night, description, updated_by) VALUES
('CAR', 5000, 7000, 'Giá ô tô: ban ngày 5.000đ/giờ, ban đêm 7.000đ/giờ', 1),
('MOTORBIKE', 2000, 3000, 'Giá xe máy: ban ngày 2.000đ/giờ, ban đêm 3.000đ/giờ', 1);

-- =============================
-- DỮ LIỆU MẪU - PARKING_SESSIONS
-- =============================

-- Xe đang trong bãi (status = IN)
INSERT INTO parking_sessions (vehicle_id, entry_time, status, staff_entry_id, card_id) VALUES
(1, NOW() - INTERVAL 2 HOUR, 'IN', 2, 1),
(2, NOW() - INTERVAL 45 MINUTE, 'IN', 2, NULL),
(3, NOW() - INTERVAL 3 HOUR, 'IN', 3, 2),
(4, NOW() - INTERVAL 1 HOUR, 'IN', 3, NULL),
(5, NOW() - INTERVAL 5 HOUR, 'IN', 2, 3);

-- Xe đã ra (status = OUT) - hôm nay
INSERT INTO parking_sessions (vehicle_id, card_id, entry_time, exit_time, total_fee, status, staff_entry_id, staff_exit_id) VALUES
(6, NULL, NOW() - INTERVAL 4 HOUR, NOW() - INTERVAL 1 HOUR, 6000, 'OUT', 2, 2),
(7, 4, NOW() - INTERVAL 6 HOUR, NOW() - INTERVAL 2 HOUR, 20000, 'OUT', 3, 3),
(8, NULL, NOW() - INTERVAL 3 HOUR, NOW() - INTERVAL 30 MINUTE, 4000, 'OUT', 2, 3),
(9, 5, NOW() - INTERVAL 8 HOUR, NOW() - INTERVAL 1 HOUR, 35000, 'OUT', 2, 2),
(10, NULL, NOW() - INTERVAL 2 HOUR, NOW() - INTERVAL 15 MINUTE, 4000, 'OUT', 3, 3);

-- Xe đã ra - hôm qua
INSERT INTO parking_sessions (vehicle_id, card_id, entry_time, exit_time, total_fee, status, staff_entry_id, staff_exit_id) VALUES
(1, 6, NOW() - INTERVAL 26 HOUR, NOW() - INTERVAL 23 HOUR, 15000, 'OUT', 2, 2),
(2, NULL, NOW() - INTERVAL 25 HOUR, NOW() - INTERVAL 22 HOUR, 6000, 'OUT', 3, 3),
(3, 7, NOW() - INTERVAL 28 HOUR, NOW() - INTERVAL 24 HOUR, 20000, 'OUT', 2, 2),
(4, NULL, NOW() - INTERVAL 27 HOUR, NOW() - INTERVAL 24 HOUR, 6000, 'OUT', 3, 3),
(5, 8, NOW() - INTERVAL 30 HOUR, NOW() - INTERVAL 25 HOUR, 25000, 'OUT', 2, 3);

-- =============================
-- DỮ LIỆU MẪU - AUDIT_LOGS
-- =============================
INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES
(1, 'LOGIN', 'Đăng nhập thành công từ IP: 127.0.0.1', '127.0.0.1'),
(2, 'LOGIN', 'Đăng nhập thành công từ IP: 192.168.1.100', '192.168.1.100'),
(2, 'VEHICLE_ENTRY', 'Xe vào: 51A-12345', '192.168.1.100'),
(3, 'VEHICLE_ENTRY', 'Xe vào: 59B-67890', '192.168.1.101'),
(2, 'VEHICLE_EXIT', 'Xe ra: 70H-44444, phí: 6000 VNĐ', '192.168.1.100'),
(1, 'UPDATE_PRICING', 'Cập nhật giá CAR: ngày=5000, đêm=7000', '127.0.0.1'),
(1, 'CREATE_USER', 'Tạo tài khoản: nhanvien3 vai trò: STAFF', '127.0.0.1'),
(3, 'VEHICLE_EXIT', 'Xe ra: 29A-55555, phí: 20000 VNĐ', '192.168.1.101'),
(2, 'LOGIN', 'Đăng nhập thành công từ IP: 192.168.1.100', '192.168.1.100'),
(1, 'LOGIN', 'Đăng nhập thành công từ IP: 127.0.0.1', '127.0.0.1');
