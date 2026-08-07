package com.fansilo.server.service.impl;

import cn.hutool.core.codec.Base64;
import cn.hutool.core.io.FileUtil;
import cn.hutool.core.util.IdUtil;
import cn.hutool.crypto.SecureUtil;
import cn.hutool.crypto.asymmetric.KeyType;
import cn.hutool.crypto.asymmetric.RSA;
import cn.hutool.crypto.asymmetric.Sign;
import cn.hutool.crypto.asymmetric.SignAlgorithm;
import com.wechat.pay.java.core.Config;
import com.wechat.pay.java.core.RSAAutoCertificateConfig;
import com.wechat.pay.java.service.payments.jsapi.JsapiService;
import com.wechat.pay.java.service.payments.jsapi.model.*;
import com.fansilo.server.service.WechatPayService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.FileInputStream;
import java.nio.charset.StandardCharsets;
import java.security.PrivateKey;
import java.util.HashMap;
import java.util.Map;

/**
 * 微信支付服务实现
 * 使用微信支付 Java SDK v3 接口
 */
@Slf4j
@Service
public class WechatPayServiceImpl implements WechatPayService {

    @Value("${wechat.miniapp.appid}")
    private String appid;

    @Value("${wechat.pay.mch-id}")
    private String mchId;

    @Value("${wechat.pay.api-key}")
    private String apiKey;

    @Value("${wechat.pay.cert-serial-no}")
    private String certSerialNo;

    @Value("${wechat.pay.private-key-path}")
    private String privateKeyPath;

    @Value("${wechat.pay.notify-url}")
    private String notifyUrl;

    /**
     * 构建微信支付配置
     */
    private Config buildConfig() {
        return new RSAAutoCertificateConfig.Builder()
                .merchantId(mchId)
                .privateKeyFromPath(privateKeyPath)
                .merchantSerialNumber(certSerialNo)
                .apiV3Key(apiKey)
                .build();
    }

    @Override
    public Map<String, Object> createMiniProgramPayOrder(String openid, String orderNo, int amount, String planName) {
        Config config = buildConfig();
        JsapiService service = new JsapiService.Builder().config(config).build();

        // 1. 调用统一下单接口
        PrepayRequest request = new PrepayRequest();
        Amount amountObj = new Amount();
        amountObj.setTotal(amount);
        request.setAmount(amountObj);
        request.setAppid(appid);
        request.setMchid(mchId);
        request.setDescription(planName);
        request.setNotifyUrl(notifyUrl);
        request.setOutTradeNo(orderNo);

        Payer payer = new Payer();
        payer.setOpenid(openid);
        request.setPayer(payer);

        PrepayResponse response = service.prepay(request);
        String prepayId = response.getPrepayId();
        log.info("微信支付统一下单成功, prepayId={}, orderNo={}", prepayId, orderNo);

        // 2. 生成小程序调起支付的签名参数
        String timeStamp = String.valueOf(System.currentTimeMillis() / 1000);
        String nonceStr = IdUtil.fastSimpleUUID();
        String packageStr = "prepay_id=" + prepayId;

        // 使用 Hutool 生成 RSA 签名
        // 读取私钥文件（PEM 格式）
        String privateKeyContent = FileUtil.readUtf8String(privateKeyPath);
        RSA rsa = new RSA(null, privateKeyContent);
        PrivateKey privateKey = rsa.getPrivateKey();

        // 构造签名内容: appId\ntimeStamp\nnonceStr\npackage\n
        String signMessage = appid + "\n" + timeStamp + "\n" + nonceStr + "\n" + packageStr + "\n";
        Sign signObj = SecureUtil.sign(SignAlgorithm.SHA256withRSA, privateKey, null);
        String paySign = Base64.encode(signObj.sign(signMessage.getBytes(StandardCharsets.UTF_8)));

        // 3. 返回小程序支付参数
        Map<String, Object> payParams = new HashMap<>();
        payParams.put("timeStamp", timeStamp);
        payParams.put("nonceStr", nonceStr);
        payParams.put("package", packageStr);
        payParams.put("signType", "RSA");
        payParams.put("paySign", paySign);
        payParams.put("orderNo", orderNo);

        return payParams;
    }
}
