package com.fansilo.server.controller;

import com.fansilo.server.common.Result;
import com.fansilo.server.service.SubscriptionService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 订阅相关接口
 */
@RestController
@RequestMapping("/subscription")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    /**
     * 检查订阅状态
     * GET /api/subscription/check
     */
    @GetMapping("/check")
    public Result<Map<String, Object>> checkSubscription(HttpServletRequest request) {
        Long userId = getUserId(request);
        Map<String, Object> data = subscriptionService.checkSubscription(userId);
        return Result.ok(data);
    }

    /**
     * 获取套餐列表
     * GET /api/subscription/getPlans
     */
    @GetMapping("/getPlans")
    public Result<List<Map<String, Object>>> getPlans() {
        List<Map<String, Object>> plans = subscriptionService.getPlans();
        return Result.ok(plans);
    }

    /**
     * 创建订阅订单
     * POST /api/subscription/createOrder
     */
    @PostMapping("/createOrder")
    public Result<Map<String, Object>> createOrder(HttpServletRequest request, @RequestBody Map<String, String> params) {
        Long userId = getUserId(request);
        String planType = params.get("planType");

        Map<String, Object> payParams = subscriptionService.createOrder(userId, planType);
        return Result.ok(payParams);
    }

    /**
     * 取消订阅
     * POST /api/subscription/cancel
     */
    @PostMapping("/cancel")
    public Result<Void> cancelSubscription(HttpServletRequest request) {
        Long userId = getUserId(request);
        subscriptionService.cancelSubscription(userId);
        return Result.ok();
    }

    /**
     * 从 request attribute 中获取当前登录用户ID
     * （由 JwtInterceptor 设置）
     */
    private Long getUserId(HttpServletRequest request) {
        return (Long) request.getAttribute("userId");
    }
}
