package com.parking.service;

import com.parking.entity.ParkingSession;
import com.parking.enums.SessionStatus;
import com.parking.repository.ParkingSessionRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ParkingSessionRepository sessionRepository;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Transactional(readOnly = true)
    public Map<String, Object> getRevenueReport(LocalDateTime startDate, LocalDateTime endDate, String groupBy) {
        List<Object[]> dailyData = sessionRepository.getDailyRevenue(startDate, endDate);

        List<Map<String, Object>> rows = new ArrayList<>();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        long totalCount = 0;

        for (Object[] row : dailyData) {
            Map<String, Object> item = new HashMap<>();
            item.put("date", row[0].toString());
            item.put("count", ((Number) row[1]).longValue());
            BigDecimal revenue = row[2] != null ? new BigDecimal(row[2].toString()) : BigDecimal.ZERO;
            item.put("revenue", revenue);
            rows.add(item);
            totalRevenue = totalRevenue.add(revenue);
            totalCount += ((Number) row[1]).longValue();
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRevenue", totalRevenue);
        summary.put("totalTransactions", totalCount);
        summary.put("startDate", startDate);
        summary.put("endDate", endDate);
        summary.put("data", rows);

        return summary;
    }

    @Transactional(readOnly = true)
    public byte[] exportExcel(LocalDateTime startDate, LocalDateTime endDate) throws IOException {
        List<ParkingSession> sessions = sessionRepository.findByStatusAndExitTimeBetween(
                SessionStatus.OUT, startDate, endDate);

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            createRevenueSheet(workbook, sessions, startDate, endDate);
            createDetailSheet(workbook, sessions);

            workbook.write(out);
            return out.toByteArray();
        }
    }

    private void createRevenueSheet(XSSFWorkbook workbook, List<ParkingSession> sessions,
                                     LocalDateTime start, LocalDateTime end) {
        Sheet sheet = workbook.createSheet("Doanh Thu Tổng Hợp");

        CellStyle headerStyle = createHeaderStyle(workbook);
        CellStyle titleStyle = createTitleStyle(workbook);
        CellStyle currencyStyle = createCurrencyStyle(workbook);

        // Tiêu đề
        Row titleRow = sheet.createRow(0);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("BÁO CÁO DOANH THU BÃI XE");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 5));

        Row dateRow = sheet.createRow(1);
        dateRow.createCell(0).setCellValue(
                "Từ ngày: " + start.format(DATE_FORMATTER) + " - Đến ngày: " + end.format(DATE_FORMATTER));
        sheet.addMergedRegion(new CellRangeAddress(1, 1, 0, 5));

        // Header bảng
        Row header = sheet.createRow(3);
        String[] cols = {"STT", "Ngày", "Ô tô (lượt)", "Xe máy (lượt)", "Tổng lượt", "Doanh thu (VNĐ)"};
        for (int i = 0; i < cols.length; i++) {
            Cell cell = header.createCell(i);
            cell.setCellValue(cols[i]);
            cell.setCellStyle(headerStyle);
        }

        // Nhóm dữ liệu theo ngày
        Map<String, long[]> dailyMap = new TreeMap<>();
        Map<String, BigDecimal> dailyRevenue = new TreeMap<>();

        for (ParkingSession s : sessions) {
            String day = s.getExitTime().format(DATE_FORMATTER);
            dailyMap.putIfAbsent(day, new long[2]);
            dailyRevenue.putIfAbsent(day, BigDecimal.ZERO);

            switch (s.getVehicle().getVehicleType()) {
                case CAR -> dailyMap.get(day)[0]++;
                case MOTORBIKE -> dailyMap.get(day)[1]++;
            }
            dailyRevenue.merge(day, s.getTotalFee() != null ? s.getTotalFee() : BigDecimal.ZERO, BigDecimal::add);
        }

        int rowNum = 4;
        int stt = 1;
        BigDecimal grandTotal = BigDecimal.ZERO;

        for (Map.Entry<String, long[]> entry : dailyMap.entrySet()) {
            Row row = sheet.createRow(rowNum++);
            long[] counts = entry.getValue();
            BigDecimal rev = dailyRevenue.get(entry.getKey());

            row.createCell(0).setCellValue(stt++);
            row.createCell(1).setCellValue(entry.getKey());
            row.createCell(2).setCellValue(counts[0]);
            row.createCell(3).setCellValue(counts[1]);
            row.createCell(4).setCellValue(counts[0] + counts[1]);
            Cell revCell = row.createCell(5);
            revCell.setCellValue(rev.doubleValue());
            revCell.setCellStyle(currencyStyle);
            grandTotal = grandTotal.add(rev);
        }

        // Tổng cộng
        Row totalRow = sheet.createRow(rowNum);
        Cell totalLabel = totalRow.createCell(0);
        totalLabel.setCellValue("TỔNG CỘNG");
        totalLabel.setCellStyle(headerStyle);
        sheet.addMergedRegion(new CellRangeAddress(rowNum, rowNum, 0, 4));
        Cell totalCell = totalRow.createCell(5);
        totalCell.setCellValue(grandTotal.doubleValue());
        totalCell.setCellStyle(currencyStyle);

        for (int i = 0; i < 6; i++) sheet.autoSizeColumn(i);
    }

    private void createDetailSheet(XSSFWorkbook workbook, List<ParkingSession> sessions) {
        Sheet sheet = workbook.createSheet("Chi Tiết Giao Dịch");
        CellStyle headerStyle = createHeaderStyle(workbook);
        CellStyle currencyStyle = createCurrencyStyle(workbook);

        Row header = sheet.createRow(0);
        String[] cols = {"STT", "Biển số", "Loại xe", "Thẻ", "Giờ vào", "Giờ ra", "Phí (VNĐ)", "Nhân viên ra"};
        for (int i = 0; i < cols.length; i++) {
            Cell cell = header.createCell(i);
            cell.setCellValue(cols[i]);
            cell.setCellStyle(headerStyle);
        }

        int rowNum = 1;
        for (ParkingSession s : sessions) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(rowNum - 1);
            row.createCell(1).setCellValue(s.getVehicle().getLicensePlate());
            row.createCell(2).setCellValue(s.getVehicle().getVehicleType() == com.parking.enums.VehicleType.CAR ? "Ô tô" : "Xe máy");
            row.createCell(3).setCellValue(s.getCard() != null ? s.getCard().getCardCode() : "Vé lượt");
            row.createCell(4).setCellValue(s.getEntryTime().format(FORMATTER));
            row.createCell(5).setCellValue(s.getExitTime() != null ? s.getExitTime().format(FORMATTER) : "");
            Cell feeCell = row.createCell(6);
            feeCell.setCellValue(s.getTotalFee() != null ? s.getTotalFee().doubleValue() : 0);
            feeCell.setCellStyle(currencyStyle);
            row.createCell(7).setCellValue(s.getStaffExit() != null ? s.getStaffExit().getFullName() : "");
        }

        for (int i = 0; i < 8; i++) sheet.autoSizeColumn(i);
    }

    private CellStyle createHeaderStyle(XSSFWorkbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.LIGHT_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private CellStyle createTitleStyle(XSSFWorkbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 14);
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private CellStyle createCurrencyStyle(XSSFWorkbook workbook) {
        CellStyle style = workbook.createCellStyle();
        DataFormat format = workbook.createDataFormat();
        style.setDataFormat(format.getFormat("#,##0"));
        style.setAlignment(HorizontalAlignment.RIGHT);
        return style;
    }
}
