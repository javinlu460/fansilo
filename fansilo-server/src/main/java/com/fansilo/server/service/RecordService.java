package com.fansilo.server.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.fansilo.server.entity.ShredRecord;

import java.util.Map;

public interface RecordService extends IService<ShredRecord> {

    /**
     * 添加粉碎记录
     */
    Long addRecord(Long userId, String stressText, String emotion, String wisdom);

    /**
     * 分页获取记录列表
     */
    Page<ShredRecord> getRecords(Long userId, int page, int pageSize);

    /**
     * 删除记录
     */
    void deleteRecord(Long userId, Long recordId);

    /**
     * 获取用户统计数据
     */
    Map<String, Object> getStats(Long userId);
}
