package com.fansilo.server.controller;

import com.fansilo.server.common.Result;
import com.fansilo.server.entity.ShredRecord;
import com.fansilo.server.service.RecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 记录相关接口
 */
@RestController
@RequestMapping("/records")
@RequiredArgsConstructor
public class RecordController {

    private final RecordService recordService;

    /**
     * 添加粉碎记录
     * POST /api/records/add
     */
    @PostMapping("/add")
    public Result<Map<String, Object>> addRecord(@RequestBody Map<String, String> params) {
        Long userId = getUserIdFromHeader();
        String stressText = params.get("stressText");
        String emotion = params.get("emotion");
        String wisdom = params.get("wisdom");

        Long recordId = recordService.addRecord(userId, stressText, emotion, wisdom);

        Map<String, Object> data = Map.of("_id", recordId);
        return Result.ok(data);
    }

    /**
     * 获取记录列表
     * GET /api/records/list?page=1&pageSize=20
     */
    @GetMapping("/list")
    public Result<Map<String, Object>> getRecords(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        Long userId = getUserIdFromHeader();

        var pageResult = recordService.getRecords(userId, page, pageSize);

        Map<String, Object> data = Map.of(
                "list", pageResult.getRecords(),
                "total", pageResult.getTotal(),
                "page", pageResult.getCurrent(),
                "pageSize", pageResult.getSize(),
                "hasMore", pageResult.getCurrent() < pageResult.getPages()
        );
        return Result.ok(data);
    }

    /**
     * 删除记录
     * POST /api/records/delete
     */
    @PostMapping("/delete")
    public Result<Void> deleteRecord(@RequestBody Map<String, Long> params) {
        Long userId = getUserIdFromHeader();
        Long recordId = params.get("recordId");

        recordService.deleteRecord(userId, recordId);
        return Result.ok();
    }

    /**
     * 获取统计数据
     * GET /api/records/stats
     */
    @GetMapping("/stats")
    public Result<Map<String, Object>> getStats() {
        Long userId = getUserIdFromHeader();
        Map<String, Object> stats = recordService.getStats(userId);
        return Result.ok(stats);
    }

    /**
     * 从请求头获取用户ID（简化版，实际应通过 JWT 或微信登录获取）
     */
    private Long getUserIdFromHeader() {
        // TODO: 实际项目中应从 JWT Token 或微信登录态中获取用户ID
        // 这里简化处理，从请求头获取，默认返回 1
        String userIdStr = null; // 实际应从 HttpServletRequest 中获取
        if (userIdStr != null) {
            return Long.parseLong(userIdStr);
        }
        return 1L; // 默认测试用户
    }
}
