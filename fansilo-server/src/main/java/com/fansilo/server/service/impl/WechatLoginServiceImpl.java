package com.fansilo.server.service.impl;

import cn.hutool.http.HttpUtil;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fansilo.server.entity.SysUser;
import com.fansilo.server.mapper.SysUserMapper;
import com.fansilo.server.service.WechatLoginService;
import com.fansilo.server.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 微信登录服务实现
 *
 * 流程：
 * 1. 小程序端调用 wx.login() 获取 code
 * 2. 小程序将 code 发送到后端
 * 3. 后端用 code + appid + secret 调用微信 code2Session 接口
 * 4. 微信返回 openid 和 session_key
 * 5. 后端根据 openid 查找或创建用户，生成 JWT Token 返回
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WechatLoginServiceImpl implements WechatLoginService {

    private final SysUserMapper sysUserMapper;
    private final JwtUtil jwtUtil;

    @Value("${wechat.miniapp.appid}")
    private String appid;

    @Value("${wechat.miniapp.secret}")
    private String secret;

    @Value("${wechat.miniapp.code2session-url}")
    private String code2SessionUrl;

    @Override
    public Map<String, Object> login(String code) {
        // 1. 调用微信 code2Session 接口，用 code 换取 openid
        String url = String.format("%s?appid=%s&secret=%s&js_code=%s&grant_type=authorization_code",
                code2SessionUrl, appid, secret, code);

        String response = HttpUtil.get(url);
        log.info("微信 code2Session 响应: {}", response);

        JSONObject json = JSONUtil.parseObj(response);

        // 检查微信接口是否返回错误
        if (json.containsKey("errcode") && json.getInt("errcode") != 0) {
            log.error("微信登录失败: errcode={}, errmsg={}", json.getInt("errcode"), json.getStr("errmsg"));
            throw new RuntimeException("微信登录失败: " + json.getStr("errmsg"));
        }

        String openid = json.getStr("openid");
        // session_key 用于后续解密用户加密数据（如手机号），这里先不存储
        // String sessionKey = json.getStr("session_key");

        if (openid == null || openid.isBlank()) {
            throw new RuntimeException("微信登录失败: 未获取到openid");
        }

        // 2. 根据 openid 查找或创建用户
        SysUser user = sysUserMapper.selectOne(
                new LambdaQueryWrapper<SysUser>().eq(SysUser::getOpenid, openid)
        );

        if (user == null) {
            // 新用户注册
            user = new SysUser();
            user.setOpenid(openid);
            user.setNickName("游客");
            user.setAvatarUrl("");
            user.setFirstUseDate(LocalDate.now());
            user.setLastLoginTime(LocalDateTime.now());
            user.setStatus(1);
            sysUserMapper.insert(user);
            log.info("新用户注册成功, userId={}, openid={}", user.getId(), openid);
        } else {
            // 老用户更新登录时间
            user.setLastLoginTime(LocalDateTime.now());
            sysUserMapper.updateById(user);
        }

        // 3. 生成 JWT Token
        String token = jwtUtil.generateToken(user.getId(), openid);

        // 4. 返回结果
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userId", user.getId());
        result.put("nickName", user.getNickName());
        result.put("avatarUrl", user.getAvatarUrl());

        return result;
    }
}
