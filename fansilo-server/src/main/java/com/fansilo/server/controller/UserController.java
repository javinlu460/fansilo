package com.fansilo.server.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fansilo.server.common.Result;
import com.fansilo.server.entity.SysUser;
import com.fansilo.server.mapper.SysUserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

/**
 * 用户相关接口
 */
@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final SysUserMapper sysUserMapper;

    /**
     * 微信登录/注册
     * POST /api/user/login
     */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> params) {
        String openid = params.get("openid");
        String nickName = params.getOrDefault("nickName", "游客");
        String avatarUrl = params.getOrDefault("avatarUrl", "");

        if (openid == null || openid.isBlank()) {
            return Result.fail("openid不能为空");
        }

        // 查找用户
        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getOpenid, openid);
        SysUser user = sysUserMapper.selectOne(wrapper);

        if (user == null) {
            // 新用户注册
            user = new SysUser();
            user.setOpenid(openid);
            user.setNickName(nickName);
            user.setAvatarUrl(avatarUrl);
            user.setFirstUseDate(LocalDate.now());
            user.setLastLoginTime(LocalDateTime.now());
            user.setStatus(1);
            sysUserMapper.insert(user);
        } else {
            // 更新登录时间和信息
            user.setLastLoginTime(LocalDateTime.now());
            if (nickName != null && !nickName.equals("游客")) {
                user.setNickName(nickName);
            }
            if (avatarUrl != null && !avatarUrl.isEmpty()) {
                user.setAvatarUrl(avatarUrl);
            }
            sysUserMapper.updateById(user);
        }

        Map<String, Object> data = Map.of(
                "userId", user.getId(),
                "nickName", user.getNickName(),
                "avatarUrl", user.getAvatarUrl()
        );
        return Result.ok(data);
    }

    /**
     * 获取用户信息
     * GET /api/user/info
     */
    @GetMapping("/info")
    public Result<Map<String, Object>> getUserInfo(@RequestParam Long userId) {
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null) {
            return Result.fail("用户不存在");
        }

        Map<String, Object> data = Map.of(
                "userId", user.getId(),
                "nickName", user.getNickName(),
                "avatarUrl", user.getAvatarUrl(),
                "firstUseDate", user.getFirstUseDate() != null ? user.getFirstUseDate().toString() : ""
        );
        return Result.ok(data);
    }

    /**
     * 更新用户信息
     * POST /api/user/update
     */
    @PostMapping("/update")
    public Result<Void> updateUserInfo(@RequestBody Map<String, Object> params) {
        Long userId = Long.parseLong(params.get("userId").toString());
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null) {
            return Result.fail("用户不存在");
        }

        if (params.containsKey("nickName")) {
            user.setNickName(params.get("nickName").toString());
        }
        if (params.containsKey("avatarUrl")) {
            user.setAvatarUrl(params.get("avatarUrl").toString());
        }
        sysUserMapper.updateById(user);

        return Result.ok();
    }
}
