package com.fansilo.server.controller;

import com.fansilo.server.common.Result;
import com.fansilo.server.entity.ShredRecord;
import com.fansilo.server.service.RecordService;
import jakarta.servlet.http.HttpServletRequest;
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
    public Result<Map<String, Object>> addRecord(HttpServletRequest request, @RequestBody Map<String, String> params) {
        Long userId = getUserId(request);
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
            HttpServletRequest request,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        Long userId = getUserId(request);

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
    public Result<Void> deleteRecord(HttpServletRequest request, @RequestBody Map<String, Long> params) {
        Long userId = getUserId(request);
        Long recordId = params.get("recordId");

        recordService.deleteRecord(userId, recordId);
        return Result.ok();
    }

    /**
     * 获取统计数据
     * GET /api/records/stats
     */
    @GetMapping("/stats")
    public Result<Map<String, Object>> getStats(HttpServletRequest request) {
        Long userId = getUserId(request);
        Map<String, Object> stats = recordService.getStats(userId);
        return Result.ok(stats);
    }

    /**
     * 从 request attribute 中获取当前登录用户ID
     * （由 JwtInterceptor 设置）
     */
    private Long getUserId(HttpServletRequest request) {
        return (Long) request.getAttribute("userId");
    }
}
