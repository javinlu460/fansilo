package com.fansilo.server.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.fansilo.server.entity.UserSubscription;

import java.util.List;
import java.util.Map;

public interface SubscriptionService extends IService<UserSubscription> {

    /**
     * 检查当前订阅状态
     */
    Map<String, Object> checkSubscription(Long userId);

    /**
     * 获取套餐列表
     */
    List<Map<String, Object>> getPlans();

    /**
     * 创建订阅订单
     */
    Map<String, Object> createOrder(Long userId, String planType);

    /**
     * 取消订阅
     */
    void cancelSubscription(Long userId);

    /**
     * 处理微信支付成功回调
     * 更新订单状态和订阅状态
     *
     * @param orderNo       商户订单号
     * @param transactionId 微信支付流水号
     */
    void handlePaySuccess(String orderNo, String transactionId);
}
