package com.fansilo.server.service.impl;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fansilo.server.entity.PayOrder;
import com.fansilo.server.entity.SubscriptionPlan;
import com.fansilo.server.entity.SysUser;
import com.fansilo.server.entity.UserSubscription;
import com.fansilo.server.mapper.PayOrderMapper;
import com.fansilo.server.mapper.SubscriptionPlanMapper;
import com.fansilo.server.mapper.SysUserMapper;
import com.fansilo.server.mapper.UserSubscriptionMapper;
import com.fansilo.server.service.SubscriptionService;
import com.fansilo.server.service.WechatPayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubscriptionServiceImpl extends ServiceImpl<UserSubscriptionMapper, UserSubscription> implements SubscriptionService {

    private final SubscriptionPlanMapper planMapper;
    private final PayOrderMapper payOrderMapper;
    private final SysUserMapper sysUserMapper;
    private final WechatPayService wechatPayService;

    @Override
    public Map<String, Object> checkSubscription(Long userId) {
        Map<String, Object> result = new HashMap<>();

        // 查询当前生效的订阅
        LambdaQueryWrapper<UserSubscription> wrapper = new LambdaQueryWrapper<UserSubscription>()
                .eq(UserSubscription::getUserId, userId)
                .eq(UserSubscription::getStatus, "active")
                .gt(UserSubscription::getExpireAt, LocalDateTime.now())
                .orderByDesc(UserSubscription::getExpireAt)
                .last("LIMIT 1");

        UserSubscription sub = baseMapper.selectOne(wrapper);

        if (sub == null) {
            result.put("status", "none");
            result.put("planName", "");
            result.put("daysLeft", 0);
            result.put("expireAt", "");
        } else {
            result.put("status", "active");
            result.put("planName", sub.getPlanName());
            result.put("planType", sub.getPlanType());
            long daysLeft = java.time.temporal.ChronoUnit.DAYS.between(LocalDateTime.now(), sub.getExpireAt());
            result.put("daysLeft", Math.max(0, daysLeft));
            result.put("expireAt", sub.getExpireAt().toString());
        }

        return result;
    }

    @Override
    public List<Map<String, Object>> getPlans() {
        LambdaQueryWrapper<SubscriptionPlan> wrapper = new LambdaQueryWrapper<SubscriptionPlan>()
                .eq(SubscriptionPlan::getStatus, 1)
                .orderByAsc(SubscriptionPlan::getSortOrder);

        return planMapper.selectList(wrapper).stream().map(plan -> {
            Map<String, Object> map = new HashMap<>();
            map.put("planType", plan.getPlanType());
            map.put("planName", plan.getPlanName());
            map.put("price", plan.getPrice());
            map.put("originalPrice", plan.getOriginalPrice());
            map.put("durationDays", plan.getDurationDays());
            map.put("description", plan.getDescription());
            return map;
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public Map<String, Object> createOrder(Long userId, String planType) {
        // 查询套餐
        LambdaQueryWrapper<SubscriptionPlan> planWrapper = new LambdaQueryWrapper<SubscriptionPlan>()
                .eq(SubscriptionPlan::getPlanType, planType)
                .eq(SubscriptionPlan::getStatus, 1);
        SubscriptionPlan plan = planMapper.selectOne(planWrapper);

        if (plan == null) {
            throw new RuntimeException("套餐不存在或已下架");
        }

        // 查询用户 openid
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null || user.getOpenid() == null) {
            throw new RuntimeException("用户信息不存在");
        }

        // 创建订单
        PayOrder order = new PayOrder();
        order.setOrderNo("FSL" + IdUtil.fastSimpleUUID().substring(0, 16).toUpperCase());
        order.setUserId(userId);
        order.setPlanType(planType);
        order.setAmount(plan.getPrice());
        order.setStatus("pending");
        payOrderMapper.insert(order);

        // 创建订阅记录（待支付状态）
        UserSubscription sub = new UserSubscription();
        sub.setUserId(userId);
        sub.setPlanType(plan.getPlanType());
        sub.setPlanName(plan.getPlanName());
        sub.setStatus("pending");
        sub.setStartAt(LocalDateTime.now());
        sub.setExpireAt(LocalDateTime.now().plusDays(plan.getDurationDays()));
        sub.setAutoRenew(1);
        sub.setOrderNo(order.getOrderNo());
        baseMapper.insert(sub);

        // 调用微信支付统一下单接口，获取支付参数
        Map<String, Object> payParams = wechatPayService.createMiniProgramPayOrder(
                user.getOpenid(),
                order.getOrderNo(),
                plan.getPrice(),
                plan.getPlanName()
        );

        return payParams;
    }

    @Override
    @Transactional
    public void cancelSubscription(Long userId) {
        LambdaQueryWrapper<UserSubscription> wrapper = new LambdaQueryWrapper<UserSubscription>()
                .eq(UserSubscription::getUserId, userId)
                .eq(UserSubscription::getStatus, "active");

        UserSubscription sub = baseMapper.selectOne(wrapper);
        if (sub != null) {
            sub.setAutoRenew(0);
            sub.setStatus("cancelled");
            baseMapper.updateById(sub);
        }
    }

    @Override
    @Transactional
    public void handlePaySuccess(String orderNo, String transactionId) {
        // 1. 更新订单状态
        LambdaQueryWrapper<PayOrder> orderWrapper = new LambdaQueryWrapper<PayOrder>()
                .eq(PayOrder::getOrderNo, orderNo);
        PayOrder order = payOrderMapper.selectOne(orderWrapper);

        if (order == null) {
            throw new RuntimeException("订单不存在: " + orderNo);
        }

        if ("paid".equals(order.getStatus())) {
            log.info("订单已支付，无需重复处理: {}", orderNo);
            return;
        }

        order.setStatus("paid");
        order.setTransactionId(transactionId);
        order.setPayTime(LocalDateTime.now());
        payOrderMapper.updateById(order);

        // 2. 更新订阅状态为 active
        LambdaQueryWrapper<UserSubscription> subWrapper = new LambdaQueryWrapper<UserSubscription>()
                .eq(UserSubscription::getOrderNo, orderNo);
        UserSubscription sub = baseMapper.selectOne(subWrapper);

        if (sub != null) {
            sub.setStatus("active");
            sub.setStartAt(LocalDateTime.now());
            baseMapper.updateById(sub);
            log.info("订阅已激活: orderNo={}, userId={}, planType={}", orderNo, sub.getUserId(), sub.getPlanType());
        }
    }
}
