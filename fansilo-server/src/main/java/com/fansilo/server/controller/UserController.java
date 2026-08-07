package com.fansilo.server.controller;

import com.fansilo.server.common.Result;
import com.fansilo.server.entity.SysUser;
import com.fansilo.server.mapper.SysUserMapper;
import com.fansilo.server.service.WechatLoginService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 用户相关接口
 */
@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final WechatLoginService wechatLoginService;
    private final SysUserMapper sysUserMapper;

    /**
     * 微信小程序登录
     * 前端调用 wx.login() 获取 code，传给后端
     * POST /api/user/login
     * Body: { "code": "wx_login_code" }
     */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> params) {
        String code = params.get("code");
        if (code == null || code.isBlank()) {
            return Result.fail("code不能为空");
        }

        Map<String, Object> data = wechatLoginService.login(code);
        return Result.ok(data);
    }

    /**
     * 获取当前用户信息（需登录）
     * GET /api/user/info
     */
    @GetMapping("/info")
    public Result<Map<String, Object>> getUserInfo(HttpServletRequest request) {
        Long userId = getUserId(request);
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
     * 更新用户信息（需登录）
     * POST /api/user/update
     * Body: { "nickName": "xxx", "avatarUrl": "xxx" }
     */
    @PostMapping("/update")
    public Result<Void> updateUserInfo(HttpServletRequest request, @RequestBody Map<String, String> params) {
        Long userId = getUserId(request);
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null) {
            return Result.fail("用户不存在");
        }

        if (params.containsKey("nickName")) {
            user.setNickName(params.get("nickName"));
        }
        if (params.containsKey("avatarUrl")) {
            user.setAvatarUrl(params.get("avatarUrl"));
        }
        sysUserMapper.updateById(user);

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
