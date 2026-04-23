package com.rmc.hospital.dto;

import lombok.Data;
import java.util.List;

@Data
public class BillRequest {
    private String uhid;
    private String patientName;
    private Double totalAmount;
    private List<BillItemRequest> items;
    private List<Long> itemIds; // List of IDs from doctor_recommendations

    @Data
    public static class BillItemRequest {
        private String testName;
        private Double price;
        private Integer quantity;
        private String doctorName;
    }
}
