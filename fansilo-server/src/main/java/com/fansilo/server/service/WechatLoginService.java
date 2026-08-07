package com.fansilo.server.service;

import java.util.Map;

/**
 * 微信登录服务接口
 */
public interface WechatLoginService {

    /**
     * 微信小程序登录
     * 前端调用 wx.login() 获取 code，传给后端换取 openid 并生成 JWT Token
     *
     * @param code 微信登录临时凭证
     * @return { token, userId, nickName, avatarUrl }
     */
    Map<String, Object> login(String code);
}
