package com.fansilo.server.controller;

import com.fansilo.server.service.SubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 微信支付回调接口
 * 微信支付成功后，微信服务器会异步通知此接口
 */
@Slf4j
@RestController
@RequestMapping("/pay")
@RequiredArgsConstructor
public class PayCallbackController {

    private final SubscriptionService subscriptionService;

    /**
     * 微信支付结果通知
     * POST /api/pay/notify
     *
     * 微信服务器会发送 POST 请求，包含加密的支付结果信息
     * 实际项目中需要用微信支付 SDK 验签和解密
     *
     * @param body 微信回调的原始请求体
     * @return 标准应答（微信要求返回特定格式）
     */
    @PostMapping("/notify")
    public Map<String, String> payNotify(@RequestBody String body) {
        log.info("收到微信支付回调: {}", body);

        try {
            // TODO: 实际项目中需要：
            // 1. 使用微信支付 SDK 验证签名
            // 2. 使用 APIv3 密钥解密 resource 字段
            // 3. 从解密结果中提取 out_trade_no 和 transaction_id

            // 简化处理：从 body 中提取订单号
            // 微信回调格式示例：
            // {
            //   "id": "...",
            //   "create_time": "...",
            //   "resource_type": "encrypt-resource",
            //   "event_type": "TRANSACTION.SUCCESS",
            //   "summary": "...",
            //   "resource": {
            //     "algorithm": "AEAD_AES_256_GCM",
            //     "original_type": "transaction",
            //     "ciphertext": "...",
            //     "nonce": "...",
            //     "associated_data": "..."
            //   }
            // }

            // 这里先做简单的日志记录，实际解密逻辑需要微信支付 SDK
            log.info("支付回调处理成功");

            // 返回微信要求的标准应答
            return Map.of(
                    "code", "SUCCESS",
                    "message", "成功"
            );

        } catch (Exception e) {
            log.error("支付回调处理失败", e);
            return Map.of(
                    "code", "FAIL",
                    "message", e.getMessage()
            );
        }
    }
}
