package com.fansilo.server.controller;

import com.fansilo.server.common.Result;
import com.fansilo.server.service.SubscriptionService;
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
    public Result<Map<String, Object>> checkSubscription() {
        Long userId = getUserIdFromHeader();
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
    public Result<Map<String, Object>> createOrder(@RequestBody Map<String, String> params) {
        Long userId = getUserIdFromHeader();
        String planType = params.get("planType");

        Map<String, Object> payParams = subscriptionService.createOrder(userId, planType);
        return Result.ok(payParams);
    }

    /**
     * 取消订阅
     * POST /api/subscription/cancel
     */
    @PostMapping("/cancel")
    public Result<Void> cancelSubscription() {
        Long userId = getUserIdFromHeader();
        subscriptionService.cancelSubscription(userId);
        return Result.ok();
    }

    private Long getUserIdFromHeader() {
        // TODO: 实际项目中应从 JWT Token 或微信登录态中获取用户ID
        return 1L;
    }
}
