package com.rmc.hospital.config;

import com.rmc.hospital.context.TenantContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class TenantInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String tenantIdStr = request.getHeader("X-Tenant-ID");
        if (tenantIdStr != null && !tenantIdStr.isEmpty()) {
            try {
                TenantContext.setCurrentTenant(Long.valueOf(tenantIdStr));
            } catch (NumberFormatException e) {
                // Ignore invalid ID
            }
        }
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        TenantContext.clear();
    }
}
