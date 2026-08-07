package com.fansilo.server.service;

import java.util.Map;

/**
 * 微信支付服务接口
 */
public interface WechatPayService {

    /**
     * 创建小程序支付订单
     *
     * @param openid     用户 openid
     * @param orderNo    商户订单号
     * @param amount     支付金额（单位：分）
     * @param planName   套餐名称（作为商品描述）
     * @return 小程序调起支付所需的参数
     */
    Map<String, Object> createMiniProgramPayOrder(String openid, String orderNo, int amount, String planName);
}
